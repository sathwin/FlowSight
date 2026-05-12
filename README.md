# FlowSight 🚗📊

**Real-Time Traffic Intelligence Platform**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.11+](https://img.shields.io/badge/python-3.11+-blue.svg)](https://www.python.org/downloads/)
[![React 18](https://img.shields.io/badge/react-18-61DAFB.svg)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688.svg)](https://fastapi.tiangolo.com/)
[![Docker](https://img.shields.io/badge/docker-ready-2496ED.svg)](https://www.docker.com/)
[![Kubernetes](https://img.shields.io/badge/kubernetes-ready-326CE5.svg)](https://kubernetes.io/)

FlowSight is a **demo-ready, production-grade** traffic intelligence system showcasing:
- Computer Vision & AI Model Serving
- Real-Time Event Streaming (Kafka)
- Modern Full-Stack Development (React + FastAPI)
- Cloud-Native DevOps (Docker, Kubernetes, CI/CD)
- Enterprise Observability (Prometheus, Grafana)

> **🎯 Built for Recruiters**: See [RECRUITER_NOTES.md](RECRUITER_NOTES.md) for a detailed technical breakdown.

## 📸 Screenshots

### Dashboard Overview
![Dashboard Overview](docs/screenshots/dashboard-overview.png)
*Real-time traffic monitoring with key metrics and camera status*

### Live Detection
![Live Detection](docs/screenshots/live-detection.png)
*Vehicle detection with bounding boxes and confidence scores*

### Analytics & Charts
![Analytics](docs/screenshots/analytics.png)
*Time-series analysis and traffic patterns*

### System Health
![System Health](docs/screenshots/system-health.png)
*Service monitoring and health checks*

### Grafana Dashboard
![Grafana](docs/screenshots/grafana-dashboard.png)
*Prometheus metrics visualization in Grafana*

## 🌟 Features

- **Real-Time Vehicle Detection**: Simulated YOLOv8/ONNX model inference with bounding box visualization
- **Live Traffic Metrics**: Vehicle count, average speed, congestion score, inference latency
- **Analytics Dashboard**: Time-series charts for traffic patterns and trends
- **Event Stream**: Kafka-style event streaming with Server-Sent Events (SSE)
- **System Health Monitoring**: Service health checks and status dashboard
- **Prometheus Metrics**: Comprehensive metrics collection for observability
- **Grafana Dashboards**: Pre-configured dashboards for traffic intelligence visualization

## 🏗️ Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   React     │────▶│   FastAPI    │────▶│   Redis     │
│  Frontend   │     │   Backend    │     │   Cache     │
└─────────────┘     └──────────────┘     └─────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │    Kafka     │
                    │   Streaming  │
                    └──────────────┘
                           │
                           ▼
                    ┌──────────────┐     ┌─────────────┐
                    │  Inference   │────▶│   YOLOv8    │
                    │   Service    │     │  (Simulated)│
                    └──────────────┘     └─────────────┘
                           │
                           ▼
                    ┌──────────────┐     ┌─────────────┐
                    │  Prometheus  │────▶│   Grafana   │
                    │   Metrics    │     │  Dashboard  │
                    └──────────────┘     └─────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local frontend development)
- Python 3.11+ (for local backend development)
- Make (optional, for convenience commands)

### Running with Docker Compose

```bash
# Clone the repository
git clone <repository-url>
cd FlowSight

# Start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f
```

### Access the Application

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3001 (admin/admin)

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Vite** for build tooling
- **Recharts** for analytics visualization
- **React Router** for navigation
- **Axios** for API requests

### Backend
- **FastAPI** - Modern Python web framework
- **Pydantic** - Data validation
- **Uvicorn** - ASGI server
- **Prometheus Client** - Metrics collection
- **Server-Sent Events** - Real-time event streaming

### Infrastructure
- **Docker** & **Docker Compose** - Containerization
- **Kubernetes** - Orchestration (manifests included)
- **Kafka** - Event streaming (Confluent Platform)
- **Redis** - Caching and state management
- **Prometheus** - Metrics collection
- **Grafana** - Visualization and dashboards

### CI/CD
- **GitHub Actions** - Automated testing and deployment
- **Docker BuildKit** - Optimized image builds
- **Kustomize** - Kubernetes configuration management

## 📁 Project Structure

```
flowsight/
├── frontend/              # React TypeScript frontend
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Dashboard and Health pages
│   │   ├── services/     # API client
│   │   ├── types/        # TypeScript interfaces
│   │   └── utils/        # Utility functions
│   └── Dockerfile
├── backend/              # FastAPI backend
│   ├── api/             # API routes
│   ├── models/          # Pydantic models
│   ├── services/        # Business logic
│   └── Dockerfile
├── ingestion/           # Kafka producers/consumers
│   ├── producers/       # Event producers
│   └── consumers/       # Event consumers
├── inference/           # ML model inference
│   ├── models/          # Model simulators
│   └── inference_service.py
├── ml/                  # ML models and sample data
│   ├── sample_data/     # Detection samples
│   └── models/          # Model files (ONNX)
├── k8s/                 # Kubernetes manifests
│   ├── base/           # Base configurations
│   └── overlays/       # Environment-specific
├── monitoring/          # Observability configs
│   ├── prometheus/     # Prometheus config
│   └── grafana/        # Grafana dashboards
├── .github/workflows/   # CI/CD pipelines
├── docker-compose.yml   # Local development stack
├── Makefile            # Convenience commands
└── README.md
```

## 🔧 Development

### Backend Development

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run development server
uvicorn main:app --reload --port 8000
```

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

### Running Kafka Locally

```bash
# Start Kafka and Zookeeper
docker-compose up -d kafka zookeeper

# Run event producer
cd ingestion
python producers/event_producer.py

# Run event consumer
python consumers/event_consumer.py
```

## 📊 API Endpoints

### Health & Monitoring
- `GET /health` - System health check
- `GET /metrics` - Prometheus metrics

### Cameras
- `GET /api/cameras` - List all cameras
- `GET /api/cameras/{camera_id}` - Get camera details

### Detections
- `GET /api/detections/latest?camera_id={id}` - Latest detections

### Traffic
- `GET /api/traffic/summary?camera_id={id}` - Traffic summary
- `GET /api/traffic/timeseries?camera_id={id}&metric={metric}` - Time series data

### Events
- `GET /api/events` - Recent events
- `GET /api/events/stream` - SSE event stream

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest --cov=. --cov-report=html
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:coverage
```

## 🚢 Deployment

### Kubernetes Deployment

```bash
# Apply base configuration
kubectl apply -k k8s/base

# Apply production overlay
kubectl apply -k k8s/overlays/prod

# Check deployment status
kubectl get pods -n flowsight
kubectl get services -n flowsight

# View logs
kubectl logs -f deployment/flowsight-backend -n flowsight
```

### Using Helm (Optional)

```bash
# Install with Helm
helm install flowsight ./charts/flowsight

# Upgrade deployment
helm upgrade flowsight ./charts/flowsight
```

## 📈 Monitoring

### Prometheus Metrics

Key metrics exposed:
- `flowsight_requests_total` - API request count
- `flowsight_request_duration_seconds` - Request latency
- `flowsight_detections_total` - Vehicle detection count
- `flowsight_inference_duration_ms` - Model inference time
- `flowsight_vehicle_count` - Current vehicle count
- `flowsight_congestion_score` - Traffic congestion
- `flowsight_events_total` - Event count by type

### Grafana Dashboards

Pre-configured dashboards:
1. **Traffic Intelligence** - Vehicle counts, speeds, congestion
2. **System Performance** - API latency, throughput, error rates
3. **Model Metrics** - Inference time, confidence distribution
4. **Event Stream** - Event rates and patterns

## 🔐 Security Considerations

⚠️ **Demo Configuration**: This is a demonstration project. For production:

- Enable authentication/authorization
- Use secrets management (e.g., Kubernetes Secrets, Vault)
- Configure HTTPS/TLS
- Set up network policies
- Enable RBAC in Kubernetes
- Implement rate limiting
- Add input validation and sanitization
- Configure CORS properly
- Use security scanning in CI/CD

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- YOLOv8 by Ultralytics
- FastAPI by Sebastián Ramírez
- React team
- Prometheus & Grafana communities
- Confluent Kafka

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Built with ❤️ for demonstrating modern traffic intelligence systems**
