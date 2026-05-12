import time
import random
import numpy as np
from typing import List, Dict, Tuple, Any
from dataclasses import dataclass


@dataclass
class Detection:
    """Vehicle detection result"""
    class_id: int
    class_name: str
    confidence: float
    bbox: Tuple[float, float, float, float]  # x, y, width, height
    tracking_id: int = None


class YOLOv8Simulator:
    """
    Simulated YOLOv8 object detection model.
    In production, this would load and run a real ONNX model.
    """

    def __init__(self, model_path: str = None):
        self.model_path = model_path
        self.classes = {
            0: "car",
            1: "truck",
            2: "bus",
            3: "motorcycle",
            4: "van"
        }
        self.input_size = (640, 640)  # YOLOv8 default input size
        self.confidence_threshold = 0.25
        self.nms_threshold = 0.45

        # Simulate model loading time
        time.sleep(0.1)
        print(f"YOLOv8 Simulator initialized (simulated model: {model_path or 'default'})")

    def preprocess(self, image: np.ndarray) -> np.ndarray:
        """
        Preprocess image for YOLO inference.
        In production: resize, normalize, transpose to NCHW format.
        """
        # Simulate preprocessing
        h, w = image.shape[:2]
        input_h, input_w = self.input_size

        # Calculate scaling factors
        scale = min(input_w / w, input_h / h)
        self.scale = scale

        return image  # Return as-is for simulation

    def postprocess(
        self,
        outputs: np.ndarray,
        original_shape: Tuple[int, int]
    ) -> List[Detection]:
        """
        Postprocess YOLO outputs: apply NMS, scale boxes, filter by confidence.
        In production: parse YOLO output format, apply NMS.
        """
        # Simulate postprocessing - return mock detections
        return []

    def infer(self, image: np.ndarray) -> Tuple[List[Detection], float]:
        """
        Run inference on image.
        Returns: (detections, inference_time_ms)
        """
        start_time = time.time()

        # Get image dimensions
        h, w = image.shape[:2]

        # Simulate inference time (15-35ms)
        inference_delay = random.uniform(0.015, 0.035)
        time.sleep(inference_delay)

        # Generate random number of vehicles
        num_vehicles = random.randint(3, 15)

        detections = []
        for i in range(num_vehicles):
            # Random vehicle class
            class_id = random.choice(list(self.classes.keys()))
            class_name = self.classes[class_id]

            # Random confidence (0.75-0.99)
            confidence = random.uniform(0.75, 0.99)

            # Random bounding box
            bbox_w = random.randint(60, 150)
            bbox_h = random.randint(50, 120)
            bbox_x = random.randint(0, max(0, w - bbox_w))
            bbox_y = random.randint(0, max(0, h - bbox_h))

            detection = Detection(
                class_id=class_id,
                class_name=class_name,
                confidence=confidence,
                bbox=(bbox_x, bbox_y, bbox_w, bbox_h),
                tracking_id=random.randint(1, 1000)
            )

            detections.append(detection)

        # Calculate inference time
        inference_time_ms = (time.time() - start_time) * 1000

        return detections, inference_time_ms

    def infer_batch(
        self,
        images: List[np.ndarray]
    ) -> List[Tuple[List[Detection], float]]:
        """
        Run batch inference.
        In production: process multiple images in one forward pass.
        """
        results = []
        for image in images:
            result = self.infer(image)
            results.append(result)
        return results


class ONNXModelLoader:
    """
    ONNX model loader for production use.
    This would load and run actual ONNX models.
    """

    def __init__(self, model_path: str):
        self.model_path = model_path
        # In production:
        # import onnxruntime as ort
        # self.session = ort.InferenceSession(model_path)
        print(f"ONNX Model loaded: {model_path} (simulated)")

    def run(self, input_data: np.ndarray) -> np.ndarray:
        """Run ONNX inference"""
        # In production:
        # outputs = self.session.run(None, {"images": input_data})
        # return outputs[0]

        # Simulated output
        return np.random.randn(1, 84, 8400).astype(np.float32)


def load_model(model_path: str = None, use_onnx: bool = False):
    """
    Load detection model.
    Args:
        model_path: Path to model file
        use_onnx: If True, load ONNX model. Otherwise use simulator.
    """
    if use_onnx and model_path:
        # Load real ONNX model
        return ONNXModelLoader(model_path)
    else:
        # Use simulator
        return YOLOv8Simulator(model_path)


if __name__ == "__main__":
    # Example usage
    model = YOLOv8Simulator()

    # Create dummy image
    dummy_image = np.random.randint(0, 255, (1080, 1920, 3), dtype=np.uint8)

    # Run inference
    detections, inference_time = model.infer(dummy_image)

    print(f"\nInference completed in {inference_time:.2f}ms")
    print(f"Detected {len(detections)} vehicles:")

    for i, det in enumerate(detections[:5], 1):
        print(f"  {i}. {det.class_name}: {det.confidence:.2f} @ {det.bbox}")
