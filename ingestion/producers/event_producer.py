import json
import time
import logging
from datetime import datetime
from typing import Dict, Any, Optional
from kafka import KafkaProducer
from kafka.errors import KafkaError

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class EventProducer:
    """Kafka producer for FlowSight events"""

    def __init__(
        self,
        bootstrap_servers: str = "localhost:9092",
        topic: str = "flowsight.events"
    ):
        self.topic = topic
        self.bootstrap_servers = bootstrap_servers
        self.producer: Optional[KafkaProducer] = None
        self._connect()

    def _connect(self):
        """Connect to Kafka broker"""
        try:
            self.producer = KafkaProducer(
                bootstrap_servers=self.bootstrap_servers,
                value_serializer=lambda v: json.dumps(v).encode('utf-8'),
                key_serializer=lambda k: k.encode('utf-8') if k else None,
                acks='all',  # Wait for all replicas
                retries=3,
                max_in_flight_requests_per_connection=1
            )
            logger.info(f"Connected to Kafka at {self.bootstrap_servers}")
        except Exception as e:
            logger.error(f"Failed to connect to Kafka: {e}")
            self.producer = None

    def send_event(
        self,
        event_type: str,
        camera_id: str,
        data: Dict[str, Any],
        key: Optional[str] = None
    ) -> bool:
        """Send event to Kafka topic"""
        if not self.producer:
            logger.warning("Kafka producer not connected, skipping event")
            return False

        event = {
            "event_type": event_type,
            "camera_id": camera_id,
            "timestamp": datetime.utcnow().isoformat(),
            "data": data
        }

        try:
            # Use camera_id as key for partitioning
            message_key = key or camera_id

            future = self.producer.send(
                self.topic,
                key=message_key,
                value=event
            )

            # Wait for send to complete
            record_metadata = future.get(timeout=10)

            logger.info(
                f"Event sent: {event_type} | "
                f"Topic: {record_metadata.topic} | "
                f"Partition: {record_metadata.partition} | "
                f"Offset: {record_metadata.offset}"
            )

            return True

        except KafkaError as e:
            logger.error(f"Failed to send event: {e}")
            return False

    def send_frame_received(self, camera_id: str, frame_id: int):
        """Send frame received event"""
        return self.send_event(
            event_type="frame_received",
            camera_id=camera_id,
            data={"frame_id": frame_id}
        )

    def send_detection_completed(
        self,
        camera_id: str,
        frame_id: int,
        vehicle_count: int,
        inference_time_ms: float
    ):
        """Send detection completed event"""
        return self.send_event(
            event_type="detection_completed",
            camera_id=camera_id,
            data={
                "frame_id": frame_id,
                "vehicle_count": vehicle_count,
                "inference_time_ms": inference_time_ms
            }
        )

    def send_congestion_alert(
        self,
        camera_id: str,
        vehicle_count: int,
        congestion_score: float
    ):
        """Send congestion alert event"""
        return self.send_event(
            event_type="congestion_alert",
            camera_id=camera_id,
            data={
                "vehicle_count": vehicle_count,
                "congestion_score": congestion_score
            }
        )

    def send_latency_warning(
        self,
        camera_id: str,
        inference_time_ms: float,
        threshold_ms: float = 40.0
    ):
        """Send model latency warning event"""
        return self.send_event(
            event_type="model_latency_warning",
            camera_id=camera_id,
            data={
                "inference_time_ms": inference_time_ms,
                "threshold_ms": threshold_ms
            }
        )

    def close(self):
        """Close Kafka producer"""
        if self.producer:
            self.producer.flush()
            self.producer.close()
            logger.info("Kafka producer closed")


if __name__ == "__main__":
    # Example usage
    producer = EventProducer()

    # Send sample events
    producer.send_frame_received("cam_001", 12345)
    producer.send_detection_completed("cam_001", 12345, 8, 23.5)
    producer.send_congestion_alert("cam_001", 15, 0.75)
    producer.send_latency_warning("cam_001", 45.2)

    time.sleep(2)
    producer.close()
