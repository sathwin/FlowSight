from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class BoundingBox(BaseModel):
    x: float = Field(..., description="X coordinate (top-left)")
    y: float = Field(..., description="Y coordinate (top-left)")
    width: float = Field(..., description="Bounding box width")
    height: float = Field(..., description="Bounding box height")


class Detection(BaseModel):
    id: str = Field(..., description="Detection ID")
    class_name: str = Field(..., description="Detected object class (car, truck, bus, motorcycle)")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Detection confidence score")
    bounding_box: BoundingBox = Field(..., description="Bounding box coordinates")
    speed: Optional[float] = Field(None, description="Estimated speed in km/h")
    direction: Optional[str] = Field(None, description="Direction of travel")
    tracking_id: Optional[int] = Field(None, description="Object tracking ID")


class DetectionResult(BaseModel):
    camera_id: str = Field(..., description="Camera identifier")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    frame_id: int = Field(..., description="Frame sequence number")
    detections: List[Detection] = Field(default_factory=list)
    inference_time_ms: float = Field(..., description="Model inference time in milliseconds")
    fps: float = Field(..., description="Processing FPS")
    frame_width: int = Field(default=1920)
    frame_height: int = Field(default=1080)
    vehicle_count: int = Field(..., description="Total vehicles detected")
    average_confidence: float = Field(..., description="Average detection confidence")

    class Config:
        json_schema_extra = {
            "example": {
                "camera_id": "cam_001",
                "timestamp": "2024-01-15T10:30:00Z",
                "frame_id": 12345,
                "detections": [
                    {
                        "id": "det_001",
                        "class_name": "car",
                        "confidence": 0.95,
                        "bounding_box": {"x": 100, "y": 200, "width": 80, "height": 60},
                        "speed": 45.5,
                        "direction": "north",
                        "tracking_id": 1
                    }
                ],
                "inference_time_ms": 23.5,
                "fps": 28.5,
                "frame_width": 1920,
                "frame_height": 1080,
                "vehicle_count": 8,
                "average_confidence": 0.89
            }
        }
