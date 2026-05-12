from typing import List, Optional
from datetime import datetime
from models.camera import Camera, CameraStatus


class CameraService:
    """Service for managing traffic cameras"""

    def __init__(self):
        # Mock camera data - in production this would come from a database
        self.cameras = {
            "cam_001": Camera(
                id="cam_001",
                name="Main Street & 5th Ave",
                location="Downtown Intersection",
                latitude=37.7749,
                longitude=-122.4194,
                status=CameraStatus.ONLINE,
                stream_url="/api/video/stream/cam_001",
                thumbnail_url="/static/thumbnails/cam_001.jpg",
                fps=30.0,
                resolution="1920x1080",
                last_seen=datetime.utcnow().isoformat()
            ),
            "cam_002": Camera(
                id="cam_002",
                name="Highway 101 North",
                location="Highway Mile Marker 245",
                latitude=37.7849,
                longitude=-122.4094,
                status=CameraStatus.ONLINE,
                stream_url="/api/video/stream/cam_002",
                thumbnail_url="/static/thumbnails/cam_002.jpg",
                fps=30.0,
                resolution="1920x1080",
                last_seen=datetime.utcnow().isoformat()
            ),
            "cam_003": Camera(
                id="cam_003",
                name="Bridge Plaza",
                location="Golden Gate Bridge Toll Plaza",
                latitude=37.8199,
                longitude=-122.4783,
                status=CameraStatus.ONLINE,
                stream_url="/api/video/stream/cam_003",
                thumbnail_url="/static/thumbnails/cam_003.jpg",
                fps=30.0,
                resolution="1920x1080",
                last_seen=datetime.utcnow().isoformat()
            ),
            "cam_004": Camera(
                id="cam_004",
                name="Airport Access Road",
                location="SFO Terminal Entrance",
                latitude=37.6213,
                longitude=-122.3790,
                status=CameraStatus.ONLINE,
                stream_url="/api/video/stream/cam_004",
                thumbnail_url="/static/thumbnails/cam_004.jpg",
                fps=30.0,
                resolution="1920x1080",
                last_seen=datetime.utcnow().isoformat()
            ),
            "cam_005": Camera(
                id="cam_005",
                name="Market Street Central",
                location="Market St & Powell St",
                latitude=37.7847,
                longitude=-122.4078,
                status=CameraStatus.MAINTENANCE,
                stream_url="/api/video/stream/cam_005",
                thumbnail_url="/static/thumbnails/cam_005.jpg",
                fps=30.0,
                resolution="1920x1080",
                last_seen=datetime.utcnow().isoformat()
            ),
        }

    async def get_all_cameras(self) -> List[Camera]:
        """Get all cameras"""
        return list(self.cameras.values())

    async def get_camera(self, camera_id: str) -> Optional[Camera]:
        """Get a specific camera by ID"""
        return self.cameras.get(camera_id)

    async def update_camera_status(self, camera_id: str, status: CameraStatus) -> Optional[Camera]:
        """Update camera status"""
        camera = self.cameras.get(camera_id)
        if camera:
            camera.status = status
            camera.last_seen = datetime.utcnow().isoformat()
        return camera
