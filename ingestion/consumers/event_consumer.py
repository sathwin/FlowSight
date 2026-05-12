import json
import logging
from typing import Callable, Dict, Any
from kafka import KafkaConsumer
from kafka.errors import KafkaError

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class EventConsumer:
    """Kafka consumer for FlowSight events"""

    def __init__(
        self,
        bootstrap_servers: str = "localhost:9092",
        topic: str = "flowsight.events",
        group_id: str = "flowsight-consumer-group"
    ):
        self.topic = topic
        self.bootstrap_servers = bootstrap_servers
        self.group_id = group_id
        self.consumer = None
        self.handlers: Dict[str, Callable] = {}
        self._connect()

    def _connect(self):
        """Connect to Kafka broker"""
        try:
            self.consumer = KafkaConsumer(
                self.topic,
                bootstrap_servers=self.bootstrap_servers,
                group_id=self.group_id,
                auto_offset_reset='earliest',  # Start from beginning if no offset
                enable_auto_commit=True,
                value_deserializer=lambda m: json.loads(m.decode('utf-8')),
                key_deserializer=lambda k: k.decode('utf-8') if k else None
            )
            logger.info(f"Connected to Kafka at {self.bootstrap_servers}")
            logger.info(f"Subscribed to topic: {self.topic}")
        except Exception as e:
            logger.error(f"Failed to connect to Kafka: {e}")
            self.consumer = None

    def register_handler(self, event_type: str, handler: Callable):
        """Register handler function for specific event type"""
        self.handlers[event_type] = handler
        logger.info(f"Registered handler for event type: {event_type}")

    def process_event(self, event: Dict[str, Any]):
        """Process incoming event"""
        event_type = event.get("event_type")

        if event_type in self.handlers:
            try:
                self.handlers[event_type](event)
            except Exception as e:
                logger.error(f"Error in handler for {event_type}: {e}")
        else:
            logger.debug(f"No handler for event type: {event_type}")

    def consume(self):
        """Start consuming events"""
        if not self.consumer:
            logger.error("Consumer not connected")
            return

        logger.info("Starting event consumption...")

        try:
            for message in self.consumer:
                logger.info(
                    f"Received: Topic={message.topic} | "
                    f"Partition={message.partition} | "
                    f"Offset={message.offset} | "
                    f"Key={message.key}"
                )

                event = message.value
                self.process_event(event)

        except KeyboardInterrupt:
            logger.info("Stopping consumer...")
        except KafkaError as e:
            logger.error(f"Kafka error: {e}")
        finally:
            self.close()

    def close(self):
        """Close Kafka consumer"""
        if self.consumer:
            self.consumer.close()
            logger.info("Kafka consumer closed")


# Example event handlers
def handle_frame_received(event: Dict[str, Any]):
    """Handle frame received event"""
    camera_id = event.get("camera_id")
    frame_id = event["data"].get("frame_id")
    logger.info(f"Frame received from {camera_id}: Frame #{frame_id}")


def handle_detection_completed(event: Dict[str, Any]):
    """Handle detection completed event"""
    camera_id = event.get("camera_id")
    vehicle_count = event["data"].get("vehicle_count")
    inference_time = event["data"].get("inference_time_ms")
    logger.info(
        f"Detection completed for {camera_id}: "
        f"{vehicle_count} vehicles in {inference_time:.1f}ms"
    )


def handle_congestion_alert(event: Dict[str, Any]):
    """Handle congestion alert event"""
    camera_id = event.get("camera_id")
    vehicle_count = event["data"].get("vehicle_count")
    congestion_score = event["data"].get("congestion_score")
    logger.warning(
        f"CONGESTION ALERT at {camera_id}: "
        f"{vehicle_count} vehicles (score: {congestion_score:.2f})"
    )


def handle_latency_warning(event: Dict[str, Any]):
    """Handle model latency warning event"""
    camera_id = event.get("camera_id")
    inference_time = event["data"].get("inference_time_ms")
    logger.warning(
        f"LATENCY WARNING at {camera_id}: "
        f"Inference time: {inference_time:.1f}ms"
    )


if __name__ == "__main__":
    # Create consumer and register handlers
    consumer = EventConsumer()

    consumer.register_handler("frame_received", handle_frame_received)
    consumer.register_handler("detection_completed", handle_detection_completed)
    consumer.register_handler("congestion_alert", handle_congestion_alert)
    consumer.register_handler("model_latency_warning", handle_latency_warning)

    # Start consuming
    consumer.consume()
