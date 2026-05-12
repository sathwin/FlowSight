import time
import logging
from typing import List, Dict, Any
import numpy as np
from models.yolo_simulator import YOLOv8Simulator, Detection

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class InferenceService:
    """
    Inference service for running vehicle detection.
    Manages model loading, inference, and result formatting.
    """

    def __init__(self, model_path: str = None, use_gpu: bool = False):
        self.model_path = model_path
        self.use_gpu = use_gpu
        self.model = None
        self.total_inferences = 0
        self.total_inference_time = 0.0

        self._load_model()

    def _load_model(self):
        """Load detection model"""
        logger.info("Loading detection model...")
        self.model = YOLOv8Simulator(self.model_path)
        logger.info("Model loaded successfully")

    def detect_vehicles(
        self,
        image: np.ndarray,
        confidence_threshold: float = 0.75
    ) -> Dict[str, Any]:
        """
        Detect vehicles in image.

        Args:
            image: Input image as numpy array (H, W, 3)
            confidence_threshold: Minimum confidence threshold

        Returns:
            Dictionary containing detections and metadata
        """
        if self.model is None:
            raise RuntimeError("Model not loaded")

        # Run inference
        detections, inference_time_ms = self.model.infer(image)

        # Filter by confidence threshold
        filtered_detections = [
            det for det in detections
            if det.confidence >= confidence_threshold
        ]

        # Update statistics
        self.total_inferences += 1
        self.total_inference_time += inference_time_ms

        # Format results
        result = {
            "detections": [
                {
                    "class_name": det.class_name,
                    "confidence": det.confidence,
                    "bounding_box": {
                        "x": det.bbox[0],
                        "y": det.bbox[1],
                        "width": det.bbox[2],
                        "height": det.bbox[3]
                    },
                    "tracking_id": det.tracking_id
                }
                for det in filtered_detections
            ],
            "vehicle_count": len(filtered_detections),
            "inference_time_ms": inference_time_ms,
            "fps": 1000.0 / inference_time_ms if inference_time_ms > 0 else 0.0,
            "image_shape": image.shape,
            "timestamp": time.time()
        }

        logger.debug(
            f"Detected {result['vehicle_count']} vehicles in {inference_time_ms:.1f}ms"
        )

        return result

    def detect_batch(
        self,
        images: List[np.ndarray],
        confidence_threshold: float = 0.75
    ) -> List[Dict[str, Any]]:
        """
        Run batch detection on multiple images.

        Args:
            images: List of input images
            confidence_threshold: Minimum confidence threshold

        Returns:
            List of detection results
        """
        results = []
        for image in images:
            result = self.detect_vehicles(image, confidence_threshold)
            results.append(result)
        return results

    def get_statistics(self) -> Dict[str, Any]:
        """Get inference statistics"""
        avg_inference_time = (
            self.total_inference_time / self.total_inferences
            if self.total_inferences > 0
            else 0.0
        )

        return {
            "total_inferences": self.total_inferences,
            "total_inference_time_ms": self.total_inference_time,
            "average_inference_time_ms": avg_inference_time,
            "average_fps": 1000.0 / avg_inference_time if avg_inference_time > 0 else 0.0
        }

    def reset_statistics(self):
        """Reset inference statistics"""
        self.total_inferences = 0
        self.total_inference_time = 0.0


def create_inference_service(
    model_path: str = None,
    use_gpu: bool = False
) -> InferenceService:
    """
    Factory function to create inference service.

    Args:
        model_path: Path to ONNX model (optional)
        use_gpu: Whether to use GPU acceleration

    Returns:
        Initialized InferenceService
    """
    return InferenceService(model_path=model_path, use_gpu=use_gpu)


if __name__ == "__main__":
    # Example usage
    service = create_inference_service()

    # Create dummy image
    dummy_image = np.random.randint(0, 255, (1080, 1920, 3), dtype=np.uint8)

    # Run detection
    result = service.detect_vehicles(dummy_image)

    print("\nDetection Result:")
    print(f"  Vehicles detected: {result['vehicle_count']}")
    print(f"  Inference time: {result['inference_time_ms']:.2f}ms")
    print(f"  FPS: {result['fps']:.1f}")

    # Run multiple detections
    for i in range(5):
        result = service.detect_vehicles(dummy_image)
        print(f"  Detection {i+1}: {result['vehicle_count']} vehicles in {result['inference_time_ms']:.2f}ms")

    # Print statistics
    stats = service.get_statistics()
    print("\nStatistics:")
    print(f"  Total inferences: {stats['total_inferences']}")
    print(f"  Average inference time: {stats['average_inference_time_ms']:.2f}ms")
    print(f"  Average FPS: {stats['average_fps']:.1f}")
