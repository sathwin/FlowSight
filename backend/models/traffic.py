from pydantic import BaseModel, Field
from typing import List, Dict
from enum import Enum
from datetime import datetime


class CongestionLevel(str, Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    SEVERE = "severe"


class TrafficSummary(BaseModel):
    camera_id: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    vehicle_count: int = Field(..., description="Total vehicles in current frame")
    average_speed: float = Field(..., description="Average speed in km/h")
    congestion_score: float = Field(..., ge=0.0, le=1.0, description="Congestion score (0-1)")
    congestion_level: CongestionLevel
    vehicles_by_type: Dict[str, int] = Field(default_factory=dict)
    lane_occupancy: float = Field(..., description="Percentage of lanes occupied")

    class Config:
        json_schema_extra = {
            "example": {
                "camera_id": "cam_001",
                "timestamp": "2024-01-15T10:30:00Z",
                "vehicle_count": 12,
                "average_speed": 35.5,
                "congestion_score": 0.45,
                "congestion_level": "moderate",
                "vehicles_by_type": {"car": 8, "truck": 2, "bus": 1, "motorcycle": 1},
                "lane_occupancy": 0.65
            }
        }


class TimeSeriesPoint(BaseModel):
    timestamp: datetime
    value: float
    camera_id: str


class TrafficTimeSeries(BaseModel):
    metric: str = Field(..., description="Metric name (vehicle_count, avg_speed, congestion)")
    data_points: List[TimeSeriesPoint] = Field(default_factory=list)
    start_time: datetime
    end_time: datetime
    interval_seconds: int = Field(default=60)

    class Config:
        json_schema_extra = {
            "example": {
                "metric": "vehicle_count",
                "data_points": [
                    {"timestamp": "2024-01-15T10:00:00Z", "value": 10, "camera_id": "cam_001"},
                    {"timestamp": "2024-01-15T10:01:00Z", "value": 12, "camera_id": "cam_001"}
                ],
                "start_time": "2024-01-15T10:00:00Z",
                "end_time": "2024-01-15T10:30:00Z",
                "interval_seconds": 60
            }
        }
