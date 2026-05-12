from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


class CameraStatus(str, Enum):
    ONLINE = "online"
    OFFLINE = "offline"
    MAINTENANCE = "maintenance"


class Camera(BaseModel):
    id: str = Field(..., description="Unique camera identifier")
    name: str = Field(..., description="Camera display name")
    location: str = Field(..., description="Physical location")
    latitude: float = Field(..., description="Latitude coordinate")
    longitude: float = Field(..., description="Longitude coordinate")
    status: CameraStatus = Field(default=CameraStatus.ONLINE)
    stream_url: Optional[str] = Field(None, description="Video stream URL")
    thumbnail_url: Optional[str] = Field(None, description="Thumbnail image URL")
    fps: float = Field(default=30.0, description="Frames per second")
    resolution: str = Field(default="1920x1080", description="Video resolution")
    last_seen: Optional[str] = Field(None, description="Last activity timestamp")

    class Config:
        json_schema_extra = {
            "example": {
                "id": "cam_001",
                "name": "Main Street & 5th Ave",
                "location": "Downtown Intersection",
                "latitude": 37.7749,
                "longitude": -122.4194,
                "status": "online",
                "stream_url": "/api/video/stream/cam_001",
                "thumbnail_url": "/api/video/thumbnail/cam_001",
                "fps": 30.0,
                "resolution": "1920x1080"
            }
        }
