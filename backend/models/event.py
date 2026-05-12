from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from enum import Enum
from datetime import datetime
import uuid


class EventType(str, Enum):
    FRAME_RECEIVED = "frame_received"
    DETECTION_COMPLETED = "detection_completed"
    CONGESTION_ALERT = "congestion_alert"
    MODEL_LATENCY_WARNING = "model_latency_warning"
    CAMERA_OFFLINE = "camera_offline"
    CAMERA_ONLINE = "camera_online"
    TRAFFIC_ANOMALY = "traffic_anomaly"
    SYSTEM_ERROR = "system_error"


class Event(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    event_type: EventType
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    camera_id: Optional[str] = None
    severity: str = Field(default="info", description="info, warning, error, critical")
    message: str
    metadata: Dict[str, Any] = Field(default_factory=dict)

    class Config:
        json_schema_extra = {
            "example": {
                "id": "evt_123456",
                "event_type": "congestion_alert",
                "timestamp": "2024-01-15T10:30:00Z",
                "camera_id": "cam_001",
                "severity": "warning",
                "message": "High congestion detected: 25 vehicles in frame",
                "metadata": {
                    "vehicle_count": 25,
                    "congestion_score": 0.85,
                    "average_speed": 12.5
                }
            }
        }
