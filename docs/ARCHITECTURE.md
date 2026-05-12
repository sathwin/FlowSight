# FlowSight Architecture

## Overview

FlowSight is designed as a modern, cloud-native traffic intelligence platform demonstrating best practices in microservices, event-driven architecture, and observability.

## System Components

### 1. Frontend (React + TypeScript)

**Technology Stack:**
- React 18 with TypeScript
- Tailwind CSS for styling
- Recharts for data visualization
- Axios for API communication
- React Router for navigation

**Key Features:**
- Real-time dashboard with camera feeds
- Live detection visualization with bounding boxes
- Analytics charts (time series, bar charts, gauges)
- Server-Sent Events (SSE) for event streaming
- System health monitoring page

**Architecture Patterns:**
- Component-based architecture
- Custom hooks for data fetching
- Service layer for API abstraction
- Type-safe interfaces

### 2. Backend (FastAPI)

**Technology Stack:**
- FastAPI - Modern async web framework
- Pydantic - Data validation
- Uvicorn - ASGI server
- Prometheus Client - Metrics
- SSE-Starlette - Server-Sent Events

**API Endpoints:**
- `/health` - Health checks
- `/metrics` - Prometheus metrics
- `/api/cameras/*` - Camera management
- `/api/detections/*` - Vehicle detections
- `/api/traffic/*` - Traffic analytics
- `/api/events/*` - Event streaming

**Architecture Patterns:**
- Service layer pattern
- Repository pattern (simulated)
- Dependency injection
- Async/await throughout
- Middleware for request timing and metrics

### 3. Inference Service

**Technology Stack:**
- Python with NumPy
- Simulated YOLOv8 model
- ONNX Runtime (ready for real models)

**Capabilities:**
- Real-time object detection simulation
- Bounding box generation
- Confidence scoring
- Vehicle classification (car, truck, bus, motorcycle, van)
- Tracking ID assignment

**Production Ready:**
- Drop-in ONNX model support
- GPU acceleration ready
- Batch processing capable
- Metrics collection

### 4. Ingestion Service (Kafka)

**Technology Stack:**
- Apache Kafka (Confluent Platform)
- kafka-python client
- Event-driven architecture

**Event Types:**
- `frame_received` - New frame from camera
- `detection_completed` - Detection processing done
- `congestion_alert` - Traffic congestion detected
- `model_latency_warning` - Inference time threshold exceeded
- `camera_offline` - Camera disconnected
- `system_error` - System errors

**Architecture Patterns:**
- Producer-Consumer pattern
- Event sourcing
- Pub-Sub messaging
- Topic-based routing

### 5. Storage Layer

**Redis:**
- Session management
- Caching detection results
- Real-time state management
- Rate limiting

**Future Database:**
- PostgreSQL for persistent storage
- TimescaleDB for time-series data
- S3 for video/image storage

## Data Flow

### Detection Pipeline

```
1. Camera Feed
   ↓
2. Frame Extraction
   ↓
3. Kafka Event (frame_received)
   ↓
4. Inference Service
   ↓
5. Detection Results
   ↓
6. Traffic Analysis
   ↓
7. Metrics Collection
   ↓
8. Dashboard Update (SSE)
```

### Event Flow

```
Backend Event → Kafka Topic → Consumer → Processing → Frontend (SSE)
                    ↓
              Event Storage
                    ↓
              Metrics Export
```

## Observability Stack

### Metrics (Prometheus)

**Application Metrics:**
- Request count and latency
- Detection counts by type
- Inference duration
- Vehicle counts per camera
- Congestion scores
- Event rates

**System Metrics:**
- CPU and memory usage
- Container health
- API response times
- Error rates

### Visualization (Grafana)

**Dashboards:**
1. Traffic Intelligence Dashboard
   - Vehicle counts over time
   - Speed analysis
   - Congestion heatmaps
   - Detection confidence distribution

2. System Performance Dashboard
   - API latency percentiles
   - Request throughput
   - Error rates
   - Service health

3. ML Model Dashboard
   - Inference latency
   - Model accuracy metrics
   - GPU utilization (when available)

## Deployment Architecture

### Docker Compose (Development)

```yaml
services:
  - frontend (Nginx + React)
  - backend (FastAPI)
  - redis (Cache)
  - kafka (Event streaming)
  - zookeeper (Kafka dependency)
  - prometheus (Metrics)
  - grafana (Visualization)
```

### Kubernetes (Production)

```
Namespace: flowsight
├── Deployments
│   ├── backend (3 replicas)
│   ├── frontend (2 replicas)
│   ├── redis (1 replica)
│   └── kafka (1 replica)
├── Services
│   ├── backend (ClusterIP)
│   ├── frontend (LoadBalancer)
│   ├── redis (ClusterIP)
│   └── kafka (ClusterIP)
├── ConfigMaps
│   ├── backend-config
│   └── prometheus-config
├── Secrets
│   └── app-secrets
└── Ingress
    └── flowsight-ingress
```

## Scaling Strategy

### Horizontal Scaling

**Backend:**
- Stateless design allows easy horizontal scaling
- Load balanced across multiple pods/containers
- Auto-scaling based on CPU/memory

**Frontend:**
- Multiple Nginx instances
- CDN for static assets
- Session stickiness not required

**Inference:**
- Queue-based processing
- Worker pool pattern
- GPU sharing via Kubernetes device plugins

### Vertical Scaling

**Database:**
- Read replicas for queries
- Write master for updates
- Connection pooling

**Redis:**
- Clustering for high availability
- Sentinel for failover

## Security Architecture

### Network Security
- Network policies in Kubernetes
- Service mesh (Istio/Linkerd ready)
- mTLS between services

### Application Security
- CORS configuration
- Rate limiting
- Input validation (Pydantic)
- Output sanitization

### Secrets Management
- Kubernetes Secrets
- External secrets operator ready
- Environment variable injection

## High Availability

### Backend
- Multiple replicas (3+)
- Health checks and auto-restart
- Circuit breaker pattern
- Graceful shutdown

### Data Layer
- Redis sentinel mode
- Kafka replication factor > 1
- Persistent volumes for data

### Monitoring
- Prometheus HA setup
- Grafana with HA
- Alertmanager for notifications

## Performance Considerations

### Optimization Techniques

1. **Caching Strategy**
   - Redis for hot data
   - In-memory caching for model results
   - CDN for frontend assets

2. **Database Optimization**
   - Indexed queries
   - Connection pooling
   - Query result caching

3. **API Optimization**
   - Async operations
   - Response compression
   - Pagination for large datasets

4. **Model Optimization**
   - ONNX quantization
   - TensorRT optimization
   - Batch processing

### Load Testing Targets

- 1000 requests/second
- < 100ms p95 latency
- 30 FPS per camera
- < 30ms inference time

## Future Enhancements

1. **Real Computer Vision**
   - Integrate actual YOLOv8 models
   - GPU acceleration
   - Multi-model support

2. **Advanced Analytics**
   - Predictive congestion modeling
   - Anomaly detection
   - Historical trend analysis

3. **Scalability**
   - Multi-region deployment
   - Edge computing support
   - Distributed tracing

4. **Features**
   - User authentication
   - Alert management
   - Report generation
   - Mobile app

## Technology Decisions

### Why FastAPI?
- Modern async support
- Automatic API documentation
- Type checking with Pydantic
- High performance

### Why React?
- Component reusability
- Strong ecosystem
- TypeScript support
- Easy state management

### Why Kafka?
- High throughput
- Event replay capability
- Scalable architecture
- Industry standard

### Why Prometheus + Grafana?
- Open source
- Kubernetes native
- Flexible query language
- Rich visualization

## Conclusion

FlowSight demonstrates a production-ready architecture suitable for real-world traffic intelligence systems. The modular design allows easy replacement of simulated components with real implementations while maintaining the same interfaces and contracts.
