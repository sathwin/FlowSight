import random
from typing import List, Dict
from datetime import datetime, timedelta
from models.traffic import TrafficSummary, TrafficTimeSeries, TimeSeriesPoint, CongestionLevel
from models.detection import DetectionResult


class TrafficService:
    """Service for traffic analysis and metrics"""

    def __init__(self):
        self.traffic_history = {}

    def _calculate_congestion_level(self, congestion_score: float) -> CongestionLevel:
        """Calculate congestion level from score"""
        if congestion_score < 0.3:
            return CongestionLevel.LOW
        elif congestion_score < 0.6:
            return CongestionLevel.MODERATE
        elif congestion_score < 0.85:
            return CongestionLevel.HIGH
        else:
            return CongestionLevel.SEVERE

    async def get_traffic_summary(self, detection_result: DetectionResult) -> TrafficSummary:
        """Generate traffic summary from detection result"""

        # Count vehicles by type
        vehicles_by_type = {}
        total_speed = 0
        speed_count = 0

        for detection in detection_result.detections:
            # Count by type
            class_name = detection.class_name
            vehicles_by_type[class_name] = vehicles_by_type.get(class_name, 0) + 1

            # Calculate average speed
            if detection.speed is not None:
                total_speed += detection.speed
                speed_count += 1

        average_speed = total_speed / speed_count if speed_count > 0 else 0.0

        # Calculate congestion score (0-1)
        # Based on vehicle count and average speed
        vehicle_count = detection_result.vehicle_count
        congestion_score = min(1.0, (vehicle_count / 20.0) * 0.6 + (1.0 - min(average_speed / 60.0, 1.0)) * 0.4)

        # Calculate lane occupancy (simulated)
        lane_occupancy = min(1.0, vehicle_count / 15.0)

        summary = TrafficSummary(
            camera_id=detection_result.camera_id,
            timestamp=detection_result.timestamp,
            vehicle_count=vehicle_count,
            average_speed=average_speed,
            congestion_score=congestion_score,
            congestion_level=self._calculate_congestion_level(congestion_score),
            vehicles_by_type=vehicles_by_type,
            lane_occupancy=lane_occupancy
        )

        # Store in history
        if detection_result.camera_id not in self.traffic_history:
            self.traffic_history[detection_result.camera_id] = []

        self.traffic_history[detection_result.camera_id].append(summary)

        # Keep only last 1000 entries
        if len(self.traffic_history[detection_result.camera_id]) > 1000:
            self.traffic_history[detection_result.camera_id] = self.traffic_history[detection_result.camera_id][-1000:]

        return summary

    async def get_timeseries(
        self,
        camera_id: str,
        metric: str = "vehicle_count",
        duration_minutes: int = 30,
        interval_seconds: int = 60
    ) -> TrafficTimeSeries:
        """Get time series data for a metric"""

        end_time = datetime.utcnow()
        start_time = end_time - timedelta(minutes=duration_minutes)

        data_points = []

        # If we have history, use it
        if camera_id in self.traffic_history:
            history = self.traffic_history[camera_id]

            for summary in history:
                if start_time <= summary.timestamp <= end_time:
                    value = 0.0
                    if metric == "vehicle_count":
                        value = float(summary.vehicle_count)
                    elif metric == "average_speed":
                        value = summary.average_speed
                    elif metric == "congestion_score":
                        value = summary.congestion_score

                    data_points.append(TimeSeriesPoint(
                        timestamp=summary.timestamp,
                        value=value,
                        camera_id=camera_id
                    ))

        # Generate synthetic data if not enough history
        if len(data_points) < 10:
            data_points = []
            current_time = start_time
            while current_time <= end_time:
                value = 0.0
                if metric == "vehicle_count":
                    value = float(random.randint(3, 15))
                elif metric == "average_speed":
                    value = random.uniform(25.0, 65.0)
                elif metric == "congestion_score":
                    value = random.uniform(0.2, 0.8)

                data_points.append(TimeSeriesPoint(
                    timestamp=current_time,
                    value=value,
                    camera_id=camera_id
                ))

                current_time += timedelta(seconds=interval_seconds)

        return TrafficTimeSeries(
            metric=metric,
            data_points=data_points,
            start_time=start_time,
            end_time=end_time,
            interval_seconds=interval_seconds
        )

    async def get_all_cameras_summary(self, camera_ids: List[str]) -> Dict[str, TrafficSummary]:
        """Get latest summary for all cameras"""
        summaries = {}

        for camera_id in camera_ids:
            if camera_id in self.traffic_history and self.traffic_history[camera_id]:
                summaries[camera_id] = self.traffic_history[camera_id][-1]

        return summaries
