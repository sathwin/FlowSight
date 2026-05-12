from pydantic import BaseModel, Field
from typing import Dict, Optional
from datetime import datetime


class ServiceHealth(BaseModel):
    name: str
    status: str = Field(..., description="healthy, degraded, unhealthy")
    latency_ms: Optional[float] = None
    last_check: datetime = Field(default_factory=datetime.utcnow)
    message: Optional[str] = None


class HealthStatus(BaseModel):
    status: str = Field(..., description="healthy, degraded, unhealthy")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    version: str = Field(default="1.0.0")
    uptime_seconds: float
    services: Dict[str, ServiceHealth] = Field(default_factory=dict)

    class Config:
        json_schema_extra = {
            "example": {
                "status": "healthy",
                "timestamp": "2024-01-15T10:30:00Z",
                "version": "1.0.0",
                "uptime_seconds": 3600.5,
                "services": {
                    "api": {
                        "name": "api",
                        "status": "healthy",
                        "latency_ms": 2.3,
                        "last_check": "2024-01-15T10:30:00Z"
                    },
                    "redis": {
                        "name": "redis",
                        "status": "healthy",
                        "latency_ms": 1.1,
                        "last_check": "2024-01-15T10:30:00Z"
                    },
                    "kafka": {
                        "name": "kafka",
                        "status": "healthy",
                        "latency_ms": 5.2,
                        "last_check": "2024-01-15T10:30:00Z"
                    }
                }
            }
        }
