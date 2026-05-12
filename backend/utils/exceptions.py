from typing import Optional, Dict, Any


class FlowSightException(Exception):
    """Base exception for FlowSight application"""

    def __init__(
        self,
        message: str,
        status_code: int = 500,
        details: Optional[Dict[str, Any]] = None
    ):
        self.message = message
        self.status_code = status_code
        self.details = details or {}
        super().__init__(self.message)


class CameraNotFoundException(FlowSightException):
    """Raised when a camera is not found"""

    def __init__(self, camera_id: str):
        super().__init__(
            message=f"Camera {camera_id} not found",
            status_code=404,
            details={"camera_id": camera_id}
        )


class DetectionFailedException(FlowSightException):
    """Raised when detection fails"""

    def __init__(self, camera_id: str, reason: str):
        super().__init__(
            message=f"Detection failed for camera {camera_id}: {reason}",
            status_code=500,
            details={"camera_id": camera_id, "reason": reason}
        )


class InvalidParameterException(FlowSightException):
    """Raised when invalid parameters are provided"""

    def __init__(self, parameter: str, reason: str):
        super().__init__(
            message=f"Invalid parameter '{parameter}': {reason}",
            status_code=400,
            details={"parameter": parameter, "reason": reason}
        )


class ServiceUnavailableException(FlowSightException):
    """Raised when a required service is unavailable"""

    def __init__(self, service: str, reason: str = "Service is not available"):
        super().__init__(
            message=f"Service '{service}' unavailable: {reason}",
            status_code=503,
            details={"service": service, "reason": reason}
        )


class RateLimitExceededException(FlowSightException):
    """Raised when rate limit is exceeded"""

    def __init__(self, limit: int, window: str):
        super().__init__(
            message=f"Rate limit exceeded: {limit} requests per {window}",
            status_code=429,
            details={"limit": limit, "window": window}
        )
