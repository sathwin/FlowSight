from .camera import Camera, CameraStatus
from .detection import Detection, BoundingBox, DetectionResult
from .traffic import TrafficSummary, TrafficTimeSeries, CongestionLevel
from .event import Event, EventType
from .health import HealthStatus, ServiceHealth

__all__ = [
    "Camera",
    "CameraStatus",
    "Detection",
    "BoundingBox",
    "DetectionResult",
    "TrafficSummary",
    "TrafficTimeSeries",
    "CongestionLevel",
    "Event",
    "EventType",
    "HealthStatus",
    "ServiceHealth",
]
