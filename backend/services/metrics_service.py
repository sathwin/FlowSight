from prometheus_client import Counter, Histogram, Gauge, generate_latest, CONTENT_TYPE_LATEST
from prometheus_client import CollectorRegistry


class MetricsService:
    """Service for Prometheus metrics"""

    def __init__(self):
        self.registry = CollectorRegistry()

        # Request metrics
        self.request_count = Counter(
            'flowsight_requests_total',
            'Total number of requests',
            ['method', 'endpoint', 'status'],
            registry=self.registry
        )

        self.request_duration = Histogram(
            'flowsight_request_duration_seconds',
            'Request duration in seconds',
            ['method', 'endpoint'],
            registry=self.registry
        )

        # Detection metrics
        self.detections_total = Counter(
            'flowsight_detections_total',
            'Total number of vehicle detections',
            ['camera_id', 'vehicle_type'],
            registry=self.registry
        )

        self.inference_duration = Histogram(
            'flowsight_inference_duration_ms',
            'Model inference duration in milliseconds',
            ['camera_id'],
            buckets=[10, 20, 30, 40, 50, 75, 100, 150, 200],
            registry=self.registry
        )

        self.detection_confidence = Histogram(
            'flowsight_detection_confidence',
            'Detection confidence scores',
            ['camera_id'],
            buckets=[0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 0.99, 1.0],
            registry=self.registry
        )

        # Traffic metrics
        self.vehicle_count = Gauge(
            'flowsight_vehicle_count',
            'Current number of vehicles detected',
            ['camera_id'],
            registry=self.registry
        )

        self.congestion_score = Gauge(
            'flowsight_congestion_score',
            'Congestion score (0-1)',
            ['camera_id'],
            registry=self.registry
        )

        self.average_speed = Gauge(
            'flowsight_average_speed_kmh',
            'Average vehicle speed in km/h',
            ['camera_id'],
            registry=self.registry
        )

        # System metrics
        self.camera_status = Gauge(
            'flowsight_camera_status',
            'Camera status (1=online, 0=offline)',
            ['camera_id', 'location'],
            registry=self.registry
        )

        self.fps = Gauge(
            'flowsight_processing_fps',
            'Processing frames per second',
            ['camera_id'],
            registry=self.registry
        )

        # Event metrics
        self.events_total = Counter(
            'flowsight_events_total',
            'Total number of events',
            ['event_type', 'severity'],
            registry=self.registry
        )

    def record_request(self, method: str, endpoint: str, status: int, duration: float):
        """Record HTTP request metrics"""
        self.request_count.labels(method=method, endpoint=endpoint, status=status).inc()
        self.request_duration.labels(method=method, endpoint=endpoint).observe(duration)

    def record_detection(self, camera_id: str, vehicle_type: str, confidence: float):
        """Record vehicle detection"""
        self.detections_total.labels(camera_id=camera_id, vehicle_type=vehicle_type).inc()
        self.detection_confidence.labels(camera_id=camera_id).observe(confidence)

    def record_inference(self, camera_id: str, duration_ms: float):
        """Record inference duration"""
        self.inference_duration.labels(camera_id=camera_id).observe(duration_ms)

    def update_traffic_metrics(self, camera_id: str, vehicle_count: int, congestion: float, avg_speed: float, fps: float):
        """Update traffic metrics"""
        self.vehicle_count.labels(camera_id=camera_id).set(vehicle_count)
        self.congestion_score.labels(camera_id=camera_id).set(congestion)
        self.average_speed.labels(camera_id=camera_id).set(avg_speed)
        self.fps.labels(camera_id=camera_id).set(fps)

    def update_camera_status(self, camera_id: str, location: str, is_online: bool):
        """Update camera status"""
        self.camera_status.labels(camera_id=camera_id, location=location).set(1 if is_online else 0)

    def record_event(self, event_type: str, severity: str):
        """Record event"""
        self.events_total.labels(event_type=event_type, severity=severity).inc()

    def get_metrics(self) -> bytes:
        """Get Prometheus metrics in text format"""
        return generate_latest(self.registry)

    def get_content_type(self) -> str:
        """Get Prometheus metrics content type"""
        return CONTENT_TYPE_LATEST
