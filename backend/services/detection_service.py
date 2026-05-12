import random
import time
from typing import List
from datetime import datetime, timedelta
from models.detection import Detection, BoundingBox, DetectionResult


class DetectionService:
    """Service for generating simulated vehicle detections"""

    def __init__(self):
        self.vehicle_classes = ["car", "truck", "bus", "motorcycle", "van"]
        self.frame_counter = {}
        self.detection_history = {}

    def _generate_random_detection(self, frame_width: int, frame_height: int, idx: int) -> Detection:
        """Generate a random vehicle detection"""
        vehicle_class = random.choice(self.vehicle_classes)

        # Generate random bounding box
        width = random.randint(60, 150)
        height = random.randint(50, 120)
        x = random.randint(0, frame_width - width)
        y = random.randint(0, frame_height - height)

        return Detection(
            id=f"det_{int(time.time())}_{idx}",
            class_name=vehicle_class,
            confidence=random.uniform(0.75, 0.99),
            bounding_box=BoundingBox(x=x, y=y, width=width, height=height),
            speed=random.uniform(20.0, 80.0) if random.random() > 0.3 else None,
            direction=random.choice(["north", "south", "east", "west", None]),
            tracking_id=random.randint(1, 1000)
        )

    async def generate_detections(self, camera_id: str, num_vehicles: int = None) -> DetectionResult:
        """Generate simulated detections for a camera"""

        # Initialize frame counter for camera if not exists
        if camera_id not in self.frame_counter:
            self.frame_counter[camera_id] = 0

        self.frame_counter[camera_id] += 1

        # Randomly determine number of vehicles if not specified
        if num_vehicles is None:
            # Simulate traffic patterns - more vehicles during certain times
            hour = datetime.utcnow().hour
            if 7 <= hour <= 9 or 17 <= hour <= 19:  # Rush hour
                num_vehicles = random.randint(8, 20)
            elif 22 <= hour or hour <= 5:  # Night time
                num_vehicles = random.randint(1, 5)
            else:
                num_vehicles = random.randint(3, 12)

        # Generate detections
        frame_width, frame_height = 1920, 1080
        detections = [
            self._generate_random_detection(frame_width, frame_height, i)
            for i in range(num_vehicles)
        ]

        # Simulate inference time
        inference_time = random.uniform(15.0, 35.0)
        fps = 1000.0 / inference_time if inference_time > 0 else 30.0

        # Calculate average confidence
        avg_confidence = sum(d.confidence for d in detections) / len(detections) if detections else 0.0

        result = DetectionResult(
            camera_id=camera_id,
            timestamp=datetime.utcnow(),
            frame_id=self.frame_counter[camera_id],
            detections=detections,
            inference_time_ms=inference_time,
            fps=min(fps, 30.0),
            frame_width=frame_width,
            frame_height=frame_height,
            vehicle_count=num_vehicles,
            average_confidence=avg_confidence
        )

        # Store in history
        if camera_id not in self.detection_history:
            self.detection_history[camera_id] = []

        self.detection_history[camera_id].append(result)

        # Keep only last 100 results per camera
        if len(self.detection_history[camera_id]) > 100:
            self.detection_history[camera_id] = self.detection_history[camera_id][-100:]

        return result

    async def get_latest_detection(self, camera_id: str) -> DetectionResult:
        """Get the latest detection result for a camera"""
        if camera_id in self.detection_history and self.detection_history[camera_id]:
            return self.detection_history[camera_id][-1]

        # Generate new detection if none exists
        return await self.generate_detections(camera_id)

    async def get_detection_history(self, camera_id: str, limit: int = 10) -> List[DetectionResult]:
        """Get detection history for a camera"""
        if camera_id not in self.detection_history:
            return []

        return self.detection_history[camera_id][-limit:]
