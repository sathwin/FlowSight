# Streaming Architecture

## Overview

FlowSight implements a Kafka-based event streaming architecture for real-time traffic data processing. This document describes the streaming system design, event schemas, and best practices.

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Camera     │────▶│   Producer   │────▶│    Kafka     │
│   Capture    │     │   Service    │     │    Cluster   │
└──────────────┘     └──────────────┘     └──────────────┘
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    ▼                              ▼                              ▼
            ┌──────────────┐             ┌──────────────┐             ┌──────────────┐
            │  Detection   │             │   Traffic    │             │   Alert      │
            │  Consumer    │             │   Consumer   │             │   Consumer   │
            └──────────────┘             └──────────────┘             └──────────────┘
                    │                              │                              │
                    ▼                              ▼                              ▼
            ┌──────────────┐             ┌──────────────┐             ┌──────────────┐
            │  Inference   │             │  Analytics   │             │Notification  │
            │   Service    │             │   Service    │             │   Service    │
            └──────────────┘             └──────────────┘             └──────────────┘
```

## Event Topics

### 1. Frame Events (`flowsight.frames`)

**Purpose**: Raw frame data from cameras

**Schema**:
```json
{
  "event_id": "uuid",
  "event_type": "frame_received",
  "timestamp": "2024-01-15T10:30:00.123Z",
  "camera_id": "cam_001",
  "frame_id": 12345,
  "frame_data": {
    "width": 1920,
    "height": 1080,
    "format": "jpeg",
    "size_bytes": 245678,
    "s3_url": "s3://bucket/frames/cam_001/12345.jpg"
  },
  "metadata": {
    "fps": 30.0,
    "bitrate": 5000
  }
}
```

**Partitioning**: By `camera_id` for ordered processing per camera

**Retention**: 24 hours (ephemeral, images stored in S3)

### 2. Detection Events (`flowsight.detections`)

**Purpose**: Vehicle detection results

**Schema**:
```json
{
  "event_id": "uuid",
  "event_type": "detection_completed",
  "timestamp": "2024-01-15T10:30:00.456Z",
  "camera_id": "cam_001",
  "frame_id": 12345,
  "detections": [
    {
      "detection_id": "det_001",
      "class": "car",
      "confidence": 0.95,
      "bbox": {
        "x": 100,
        "y": 200,
        "width": 80,
        "height": 60
      },
      "tracking_id": 1,
      "speed_kmh": 45.5,
      "direction": "north"
    }
  ],
  "inference_time_ms": 23.5,
  "model_version": "yolov8n-v1.0.0",
  "metadata": {
    "vehicle_count": 8,
    "avg_confidence": 0.89
  }
}
```

**Partitioning**: By `camera_id`

**Retention**: 7 days

### 3. Traffic Events (`flowsight.traffic`)

**Purpose**: Aggregated traffic metrics

**Schema**:
```json
{
  "event_id": "uuid",
  "event_type": "traffic_update",
  "timestamp": "2024-01-15T10:30:00.789Z",
  "camera_id": "cam_001",
  "metrics": {
    "vehicle_count": 12,
    "avg_speed_kmh": 35.5,
    "congestion_score": 0.45,
    "congestion_level": "moderate",
    "vehicles_by_type": {
      "car": 8,
      "truck": 2,
      "bus": 1,
      "motorcycle": 1
    },
    "lane_occupancy": 0.65
  },
  "window": {
    "start": "2024-01-15T10:29:00Z",
    "end": "2024-01-15T10:30:00Z",
    "duration_seconds": 60
  }
}
```

**Partitioning**: By `camera_id`

**Retention**: 30 days

### 4. Alert Events (`flowsight.alerts`)

**Purpose**: System alerts and anomalies

**Schema**:
```json
{
  "event_id": "uuid",
  "event_type": "congestion_alert",
  "timestamp": "2024-01-15T10:30:00.999Z",
  "severity": "warning",
  "camera_id": "cam_001",
  "alert_type": "HIGH_CONGESTION",
  "message": "High congestion detected: 25 vehicles in frame",
  "details": {
    "vehicle_count": 25,
    "congestion_score": 0.85,
    "threshold": 0.70,
    "avg_speed": 12.5
  },
  "actions_required": ["notify_traffic_control", "update_signs"]
}
```

**Partitioning**: By `severity` for prioritized processing

**Retention**: 90 days

## Producer Implementation

### Event Producer

**Location**: `ingestion/producers/event_producer.py`

**Key Features**:
```python
class EventProducer:
    def __init__(self, bootstrap_servers: str, topic: str):
        self.producer = KafkaProducer(
            bootstrap_servers=bootstrap_servers,
            value_serializer=lambda v: json.dumps(v).encode('utf-8'),
            key_serializer=lambda k: k.encode('utf-8'),
            acks='all',  # Wait for all replicas
            retries=3,
            max_in_flight_requests_per_connection=1,
            compression_type='gzip',  # Reduce bandwidth
            batch_size=16384,  # Batch messages for efficiency
            linger_ms=10  # Wait up to 10ms to batch
        )

    async def send_event(
        self,
        event_type: str,
        camera_id: str,
        data: Dict[str, Any],
        key: Optional[str] = None
    ) -> bool:
        """Send event with proper error handling"""
        try:
            message_key = key or camera_id

            future = self.producer.send(
                self.topic,
                key=message_key,
                value=event
            )

            # Wait for acknowledgment
            record_metadata = future.get(timeout=10)

            logger.info(f"Event sent: {event_type} | Partition: {record_metadata.partition}")

            return True

        except KafkaError as e:
            logger.error(f"Failed to send event: {e}")
            return False
```

### Idempotent Production

```python
producer = KafkaProducer(
    enable_idempotence=True,  # Exactly-once semantics
    transactional_id='flowsight-producer',
    acks='all'
)

# Begin transaction
producer.begin_transaction()

try:
    # Send multiple events
    for event in events:
        producer.send('flowsight.detections', value=event)

    # Commit transaction
    producer.commit_transaction()
except Exception as e:
    producer.abort_transaction()
    raise
```

## Consumer Implementation

### Event Consumer

**Location**: `ingestion/consumers/event_consumer.py`

**Key Features**:
```python
class EventConsumer:
    def __init__(
        self,
        bootstrap_servers: str,
        topic: str,
        group_id: str
    ):
        self.consumer = KafkaConsumer(
            topic,
            bootstrap_servers=bootstrap_servers,
            group_id=group_id,
            auto_offset_reset='earliest',
            enable_auto_commit=False,  # Manual commit for reliability
            value_deserializer=lambda m: json.loads(m.decode('utf-8')),
            max_poll_records=500,  # Batch processing
            session_timeout_ms=30000
        )

    async def consume(self):
        """Consume and process events"""
        try:
            for message in self.consumer:
                event = message.value

                try:
                    # Process event
                    await self.process_event(event)

                    # Commit offset after successful processing
                    self.consumer.commit()

                except Exception as e:
                    logger.error(f"Failed to process event: {e}")
                    # Implement retry or dead letter queue

        except KeyboardInterrupt:
            logger.info("Stopping consumer...")
        finally:
            self.consumer.close()
```

### Consumer Groups

```python
# Multiple consumers in same group for parallel processing
consumer_1 = EventConsumer(
    bootstrap_servers='kafka:9092',
    topic='flowsight.detections',
    group_id='detection-processor-group'
)

consumer_2 = EventConsumer(
    bootstrap_servers='kafka:9092',
    topic='flowsight.detections',
    group_id='detection-processor-group'  # Same group = load balanced
)

# Different groups for different use cases
analytics_consumer = EventConsumer(
    bootstrap_servers='kafka:9092',
    topic='flowsight.detections',
    group_id='analytics-group'  # Independent offset tracking
)
```

## Stream Processing

### Kafka Streams

```python
from kafka import KafkaStreams, StreamsBuilder

builder = StreamsBuilder()

# Read from detections topic
detections_stream = builder.stream('flowsight.detections')

# Filter high confidence detections
high_confidence = detections_stream.filter(
    lambda key, value: value['avg_confidence'] > 0.90
)

# Aggregate vehicle counts per camera per minute
vehicle_counts = detections_stream \
    .group_by_key() \
    .window_by(TimeWindow.of_size_and_grace(60000, 5000)) \
    .count() \
    .to_stream()

# Write to traffic topic
vehicle_counts.to('flowsight.traffic')

# Build and start
streams = KafkaStreams(builder.build(), config)
streams.start()
```

### Windowing Operations

```python
# Tumbling window (non-overlapping)
detections_stream \
    .group_by_key() \
    .window_by(TumblingWindow.of_size(60000)) \  # 1-minute windows
    .aggregate(count_vehicles)

# Hopping window (overlapping)
detections_stream \
    .group_by_key() \
    .window_by(HoppingWindow.of_size_and_advance(60000, 30000)) \  # 1-min window, 30s hop
    .aggregate(avg_speed)

# Session window (activity-based)
detections_stream \
    .group_by_key() \
    .window_by(SessionWindow.with_gap(30000)) \  # 30s inactivity gap
    .aggregate(count_active_sessions)
```

## Error Handling

### Dead Letter Queue

```python
class EventProcessor:
    def __init__(self, dlq_producer: KafkaProducer):
        self.dlq_producer = dlq_producer
        self.max_retries = 3

    async def process_with_retry(self, event: Dict, retries: int = 0):
        try:
            await self.process_event(event)
        except Exception as e:
            if retries < self.max_retries:
                # Exponential backoff
                await asyncio.sleep(2 ** retries)
                await self.process_with_retry(event, retries + 1)
            else:
                # Send to dead letter queue
                self.dlq_producer.send(
                    'flowsight.dlq',
                    value={
                        'original_event': event,
                        'error': str(e),
                        'timestamp': datetime.utcnow().isoformat(),
                        'retries': retries
                    }
                )
```

### Circuit Breaker

```python
from circuitbreaker import circuit

class ResilientProcessor:
    @circuit(failure_threshold=5, recovery_timeout=60)
    async def process_event(self, event: Dict):
        """Process event with circuit breaker protection"""
        # Processing logic
        pass
```

## Monitoring

### Lag Monitoring

```python
from prometheus_client import Gauge

consumer_lag = Gauge(
    'kafka_consumer_lag',
    'Consumer lag in messages',
    ['topic', 'partition', 'consumer_group']
)

def update_lag_metrics(consumer: KafkaConsumer):
    """Update consumer lag metrics"""
    partitions = consumer.assignment()

    for partition in partitions:
        # Get current offset
        committed = consumer.committed(partition)

        # Get high water mark
        end_offsets = consumer.end_offsets([partition])
        lag = end_offsets[partition] - committed

        consumer_lag.labels(
            topic=partition.topic,
            partition=partition.partition,
            consumer_group=consumer.config['group_id']
        ).set(lag)
```

### Key Metrics

1. **Producer Metrics**:
   - Messages sent/sec
   - Failed sends
   - Average batch size
   - Compression ratio

2. **Consumer Metrics**:
   - Messages consumed/sec
   - Consumer lag
   - Rebalances
   - Processing latency

3. **Broker Metrics**:
   - Request latency
   - Throughput (MB/sec)
   - Active connections
   - Disk usage

## Performance Optimization

### 1. Batching

```python
# Producer batching
producer = KafkaProducer(
    batch_size=32768,  # 32 KB batches
    linger_ms=100,  # Wait up to 100ms
    compression_type='snappy'
)

# Consumer batching
consumer = KafkaConsumer(
    max_poll_records=1000,  # Fetch up to 1000 records
    fetch_min_bytes=1024,  # Wait for at least 1 KB
    fetch_max_wait_ms=500  # Or 500ms
)
```

### 2. Compression

```python
# Enable compression
producer = KafkaProducer(
    compression_type='gzip',  # or 'snappy', 'lz4', 'zstd'
    compression_level=6
)
```

### 3. Partitioning Strategy

```python
class CameraPartitioner:
    """Partition by camera ID for ordered processing"""

    def partition(self, key: bytes, all_partitions: List[int], available: List[int]) -> int:
        """Consistent hashing of camera IDs"""
        return hash(key) % len(all_partitions)

producer = KafkaProducer(
    partitioner=CameraPartitioner()
)
```

## Deployment

### Docker Compose

```yaml
version: '3.8'

services:
  zookeeper:
    image: confluentinc/cp-zookeeper:7.5.0
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    depends_on:
      - zookeeper
    ports:
      - "9092:9092"
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://kafka:9092
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "true"
      KAFKA_NUM_PARTITIONS: 3
      KAFKA_DEFAULT_REPLICATION_FACTOR: 1
```

### Kubernetes

```yaml
apiVersion: kafka.strimzi.io/v1beta2
kind: Kafka
metadata:
  name: flowsight-kafka
  namespace: flowsight
spec:
  kafka:
    replicas: 3
    listeners:
      - name: plain
        port: 9092
        type: internal
        tls: false
      - name: tls
        port: 9093
        type: internal
        tls: true
    config:
      offsets.topic.replication.factor: 3
      transaction.state.log.replication.factor: 3
      transaction.state.log.min.isr: 2
      log.retention.hours: 168
      log.segment.bytes: 1073741824
      auto.create.topics.enable: false
    storage:
      type: persistent-claim
      size: 100Gi
  zookeeper:
    replicas: 3
    storage:
      type: persistent-claim
      size: 10Gi
```

## Best Practices

1. **Event Schema Evolution**: Use Avro or Protobuf for forward/backward compatibility
2. **Idempotency**: Ensure consumers can handle duplicate messages
3. **Ordering**: Use same partition key for related events
4. **Retention**: Set appropriate retention based on use case
5. **Monitoring**: Track lag, throughput, and error rates
6. **Testing**: Test with various failure scenarios
7. **Documentation**: Document event schemas and contracts
8. **Versioning**: Version your events and maintain compatibility
9. **Security**: Enable SSL/TLS and SASL authentication
10. **Backup**: Regular backups of Kafka data

## Troubleshooting

### High Consumer Lag

- Increase consumer count
- Increase partition count
- Optimize processing logic
- Check network bandwidth

### Rebalancing Issues

- Increase `session.timeout.ms`
- Reduce `max.poll.records`
- Optimize processing time

### Message Loss

- Set `acks=all`
- Enable `enable.idempotence=true`
- Increase replication factor

## Resources

- [Apache Kafka Documentation](https://kafka.apache.org/documentation/)
- [Confluent Platform](https://docs.confluent.io/)
- [Kafka Streams](https://kafka.apache.org/documentation/streams/)
- [Best Practices](https://kafka.apache.org/documentation/#producerconfigs)
