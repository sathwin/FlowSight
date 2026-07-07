import asyncio
from typing import List, AsyncGenerator
from datetime import datetime
from collections import deque
from models.event import Event, EventType


class EventService:
    """Service for managing and streaming events (Kafka-style)"""

    def __init__(self, max_events: int = 1000):
        self.events = deque(maxlen=max_events)
        self.subscribers = []

    async def publish_event(self, event: Event):
        """Publish an event to all subscribers"""
        self.events.append(event)

        # Notify all subscribers
        for subscriber in self.subscribers:
            try:
                await subscriber.put(event)
            except Exception:
                pass  # Ignore errors in notification

    async def create_event(
        self,
        event_type: EventType,
        message: str,
        camera_id: str = None,
        severity: str = "info",
        metadata: dict = None
    ) -> Event:
        """Create and publish an event"""
        event = Event(
            event_type=event_type,
            timestamp=datetime.utcnow(),
            camera_id=camera_id,
            severity=severity,
            message=message,
            metadata=metadata or {}
        )

        await self.publish_event(event)
        return event

    async def get_recent_events(self, limit: int = 100, event_type: EventType = None) -> List[Event]:
        """Get recent events, optionally filtered by type"""
        events = list(self.events)

        if event_type:
            events = [e for e in events if e.event_type == event_type]

        return events[-limit:]

    async def subscribe(self) -> AsyncGenerator[Event, None]:
        """Subscribe to event stream"""
        queue = asyncio.Queue()
        self.subscribers.append(queue)

        try:
            while True:
                event = await queue.get()
                yield event
        except asyncio.CancelledError:
            if queue in self.subscribers:
                self.subscribers.remove(queue)
            raise
        finally:
            if queue in self.subscribers:
                self.subscribers.remove(queue)

    async def generate_sample_events(self):
        """Continuously generate simulated pipeline events for the live event stream"""
        import random

        event_templates = [
            (EventType.FRAME_RECEIVED, "info", "Frame received from camera"),
            (EventType.DETECTION_COMPLETED, "info", "Vehicle detection completed"),
            (EventType.CONGESTION_ALERT, "warning", "High congestion detected"),
            (EventType.MODEL_LATENCY_WARNING, "warning", "Model inference time exceeded threshold"),
        ]

        camera_ids = ["cam_001", "cam_002", "cam_003", "cam_004"]

        while True:
            await asyncio.sleep(random.uniform(2, 5))

            event_type, severity, base_message = random.choice(event_templates)
            camera_id = random.choice(camera_ids)

            metadata = {}
            if event_type == EventType.CONGESTION_ALERT:
                vehicle_count = random.randint(15, 25)
                metadata = {
                    "vehicle_count": vehicle_count,
                    "congestion_score": random.uniform(0.7, 0.95)
                }
                message = f"{base_message}: {vehicle_count} vehicles detected"
            elif event_type == EventType.MODEL_LATENCY_WARNING:
                latency = random.uniform(45, 80)
                metadata = {"inference_time_ms": latency}
                message = f"{base_message}: {latency:.1f}ms"
            else:
                message = f"{base_message} (Camera {camera_id})"

            await self.create_event(
                event_type=event_type,
                message=message,
                camera_id=camera_id,
                severity=severity,
                metadata=metadata
            )
