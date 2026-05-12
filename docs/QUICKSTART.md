# FlowSight Quick Start Guide

Get FlowSight up and running in under 5 minutes!

## Prerequisites

- Docker and Docker Compose installed
- At least 4GB of available RAM
- Ports 3000, 8000, 9090, 9092, 3001 available

## Step 1: Clone the Repository

```bash
git clone <repository-url>
cd FlowSight
```

## Step 2: Start the Services

```bash
# Using Docker Compose
docker-compose up -d

# Or using Make
make up
```

This will start:
- Backend API (FastAPI)
- Frontend Dashboard (React)
- Redis Cache
- Kafka + Zookeeper
- Prometheus
- Grafana

## Step 3: Wait for Services to Start

```bash
# Check service status
docker-compose ps

# Or watch logs
docker-compose logs -f
```

Wait until all services show as "healthy" (about 30-60 seconds).

## Step 4: Access the Application

Open your browser and navigate to:

**Main Dashboard:** http://localhost:3000

You should see:
- List of 5 traffic cameras
- Click on any camera to view live detections
- Real-time metrics: vehicle count, speed, congestion
- Analytics charts
- Event stream panel

## Step 5: Explore Other Services

### API Documentation
http://localhost:8000/docs

Try the interactive API:
1. Click "GET /api/cameras" → "Try it out" → "Execute"
2. Click "GET /api/detections/latest" → Enter camera_id: `cam_001` → "Execute"

### Prometheus Metrics
http://localhost:9090

Example queries to try:
```
flowsight_vehicle_count
flowsight_inference_duration_ms
rate(flowsight_requests_total[5m])
```

### Grafana Dashboard
http://localhost:3001

- Username: `admin`
- Password: `admin`

Navigate to: Dashboards → FlowSight → FlowSight Traffic Intelligence

## Step 6: Test the Features

### 1. View Live Detections

1. On the main dashboard, click on a camera card
2. Watch the detection visualizer update every 3 seconds
3. See bounding boxes drawn around detected vehicles
4. Check the metrics cards updating in real-time

### 2. Explore Analytics

Scroll down to see:
- Vehicle count time series
- Average speed trends
- Congestion score bar chart
- Vehicle type distribution

### 3. Monitor Events

Check the Event Stream panel at the bottom:
- Frame received events
- Detection completed events
- Congestion alerts (when vehicle count > 15)
- Model latency warnings (when inference > 40ms)

### 4. Check System Health

Navigate to: http://localhost:3000/health

View:
- Overall system status
- Individual service health
- System uptime and version
- Service latency metrics

## Quick API Examples

### Get All Cameras
```bash
curl http://localhost:8000/api/cameras | jq
```

### Get Latest Detections
```bash
curl "http://localhost:8000/api/detections/latest?camera_id=cam_001" | jq
```

### Get Traffic Summary
```bash
curl "http://localhost:8000/api/traffic/summary?camera_id=cam_001" | jq
```

### Get Time Series Data
```bash
curl "http://localhost:8000/api/traffic/timeseries?camera_id=cam_001&metric=vehicle_count&duration_minutes=30" | jq
```

### Stream Events (Server-Sent Events)
```bash
curl -N http://localhost:8000/api/events/stream
```

## Useful Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Check Service Health
```bash
# Backend health
curl http://localhost:8000/health

# Or use Make
make health
```

### Restart Services
```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Stop Services
```bash
# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

## Troubleshooting

### Services Won't Start

```bash
# Check if ports are in use
lsof -i :3000  # Frontend
lsof -i :8000  # Backend
lsof -i :9092  # Kafka

# Check Docker resources
docker system df
docker system prune  # If low on space
```

### Backend Connection Error

```bash
# Check backend logs
docker-compose logs backend

# Verify backend is running
docker-compose ps backend

# Test backend directly
curl http://localhost:8000/health
```

### Frontend Shows Connection Error

1. Check if backend is running: `curl http://localhost:8000/health`
2. Check browser console for errors
3. Verify API URL in frontend: Should proxy to backend
4. Check nginx config in container

### Kafka Events Not Showing

```bash
# Check Kafka status
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092

# Check Kafka logs
docker-compose logs kafka

# Verify event stream endpoint
curl -N http://localhost:8000/api/events/stream
```

## Next Steps

### Customize Configuration

1. Copy `.env.example` to `.env`
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` with your settings

3. Restart services
   ```bash
   docker-compose down
   docker-compose up -d
   ```

### Development Mode

Run services locally for development:

```bash
# Install dependencies
make install

# Run backend in dev mode
make backend-dev

# In another terminal, run frontend
make frontend-dev
```

### Explore the Code

- **Backend**: `backend/main.py` - Main FastAPI application
- **Frontend**: `frontend/src/pages/Dashboard.tsx` - Main dashboard
- **Models**: `backend/models/` - Pydantic data models
- **Services**: `backend/services/` - Business logic

### Add Real Computer Vision

1. Place ONNX model in `ml/models/yolov8n.onnx`
2. Update `inference/inference_service.py` to load real model
3. Modify detection service to use real inference
4. Rebuild Docker images

## Resources

- **Full Documentation**: `README.md`
- **Architecture**: `docs/ARCHITECTURE.md`
- **Deployment Guide**: `docs/DEPLOYMENT.md`
- **API Reference**: http://localhost:8000/docs

## Get Help

- Check logs: `docker-compose logs -f`
- View service status: `docker-compose ps`
- Open an issue on GitHub
- Check the documentation in `docs/`

---

**Congratulations!** You now have FlowSight running. Explore the dashboard, try the API, and check out the monitoring tools.

For production deployment, see `docs/DEPLOYMENT.md`.
