import asyncio
import os
import time
import uuid
from contextlib import asynccontextmanager
from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI, HTTPException, Response, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.exceptions import RequestValidationError
from sse_starlette.sse import EventSourceResponse

from models import (
    Camera, DetectionResult, TrafficSummary, TrafficTimeSeries,
    Event, EventType, HealthStatus, ServiceHealth
)
from services import (
    CameraService, DetectionService, TrafficService,
    EventService, MetricsService
)
from utils import setup_logging, get_logger, FlowSightException

# Setup logging
setup_logging(log_level="INFO", json_logs=True)
logger = get_logger(__name__)

# Application startup/shutdown
start_time = time.time()
event_generator_task = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager"""
    global event_generator_task

    logger.info("Starting FlowSight API...")

    # Startup: Start event generator
    event_generator_task = asyncio.create_task(app.state.event_service.generate_sample_events())
    logger.info("Event generator started")

    yield

    # Shutdown: Cancel event generator
    logger.info("Shutting down FlowSight API...")
    if event_generator_task:
        event_generator_task.cancel()
        try:
            await event_generator_task
        except asyncio.CancelledError:
            pass
    logger.info("Shutdown complete")


# Initialize FastAPI app
app = FastAPI(
    title="FlowSight API",
    description="Real-time traffic intelligence API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware (origins configurable via FLOWSIGHT_CORS_ORIGINS, comma-separated)
cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "FLOWSIGHT_CORS_ORIGINS",
        "http://localhost:3000,http://localhost:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Exception handlers
@app.exception_handler(FlowSightException)
async def flowsight_exception_handler(request: Request, exc: FlowSightException):
    """Handle custom FlowSight exceptions"""
    logger.error(
        f"FlowSight exception: {exc.message}",
        extra={
            "status_code": exc.status_code,
            "details": exc.details,
            "path": request.url.path
        }
    )
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.message,
            "details": exc.details,
            "timestamp": datetime.utcnow().isoformat(),
            "path": request.url.path
        }
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle validation errors"""
    logger.warning(
        f"Validation error on {request.url.path}",
        extra={"errors": exc.errors()}
    )
    return JSONResponse(
        status_code=422,
        content={
            "error": "Validation error",
            "details": exc.errors(),
            "timestamp": datetime.utcnow().isoformat(),
            "path": request.url.path
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle unexpected exceptions"""
    logger.exception(
        f"Unexpected error on {request.url.path}",
        extra={"error_type": type(exc).__name__}
    )
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "message": "An unexpected error occurred",
            "timestamp": datetime.utcnow().isoformat(),
            "path": request.url.path
        }
    )


# Initialize services
app.state.camera_service = CameraService()
app.state.detection_service = DetectionService()
app.state.traffic_service = TrafficService()
app.state.event_service = EventService()
app.state.metrics_service = MetricsService()


# Middleware for request timing, logging, and metrics
@app.middleware("http")
async def request_middleware(request: Request, call_next):
    # Generate request ID
    request_id = str(uuid.uuid4())
    request.state.request_id = request_id

    # Log incoming request
    logger.info(
        f"Incoming request: {request.method} {request.url.path}",
        extra={
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "client_host": request.client.host if request.client else None
        }
    )

    # Process request
    start = time.time()
    try:
        response = await call_next(request)
        duration = time.time() - start

        # Record metrics
        app.state.metrics_service.record_request(
            method=request.method,
            endpoint=request.url.path,
            status=response.status_code,
            duration=duration
        )

        # Add headers
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Process-Time"] = f"{duration:.4f}"

        # Log response
        logger.info(
            f"Request completed: {request.method} {request.url.path}",
            extra={
                "request_id": request_id,
                "status_code": response.status_code,
                "duration": duration
            }
        )

        return response

    except Exception as e:
        duration = time.time() - start
        logger.error(
            f"Request failed: {request.method} {request.url.path}",
            extra={
                "request_id": request_id,
                "error": str(e),
                "duration": duration
            },
            exc_info=True
        )
        raise


# Health endpoints
@app.get("/health", response_model=HealthStatus, tags=["Health"])
async def health_check():
    """System health check"""
    uptime = time.time() - start_time

    services = {
        "api": ServiceHealth(
            name="api",
            status="healthy",
            latency_ms=1.2,
            last_check=datetime.utcnow(),
            message="API is running"
        ),
        "detection": ServiceHealth(
            name="detection",
            status="healthy",
            latency_ms=23.5,
            last_check=datetime.utcnow(),
            message="Detection service operational"
        ),
        "events": ServiceHealth(
            name="events",
            status="healthy",
            latency_ms=2.1,
            last_check=datetime.utcnow(),
            message="Event stream active"
        ),
    }

    return HealthStatus(
        status="healthy",
        timestamp=datetime.utcnow(),
        version="1.0.0",
        uptime_seconds=uptime,
        services=services
    )


@app.get("/metrics", tags=["Monitoring"])
async def metrics():
    """Prometheus metrics endpoint"""
    metrics_data = app.state.metrics_service.get_metrics()
    content_type = app.state.metrics_service.get_content_type()
    return Response(content=metrics_data, media_type=content_type)


# Camera endpoints
@app.get("/api/cameras", response_model=List[Camera], tags=["Cameras"])
async def get_cameras():
    """Get all traffic cameras"""
    cameras = await app.state.camera_service.get_all_cameras()

    # Update camera status metrics
    for camera in cameras:
        app.state.metrics_service.update_camera_status(
            camera.id,
            camera.location,
            camera.status.value == "online"
        )

    return cameras


@app.get("/api/cameras/{camera_id}", response_model=Camera, tags=["Cameras"])
async def get_camera(camera_id: str):
    """Get a specific camera"""
    camera = await app.state.camera_service.get_camera(camera_id)
    if not camera:
        raise HTTPException(status_code=404, detail="Camera not found")
    return camera


# Detection endpoints
@app.get("/api/detections/latest", response_model=DetectionResult, tags=["Detections"])
async def get_latest_detections(camera_id: str):
    """Get latest detections for a camera"""
    # Generate new detection
    detection_result = await app.state.detection_service.generate_detections(camera_id)

    # Record metrics
    app.state.metrics_service.record_inference(camera_id, detection_result.inference_time_ms)

    for detection in detection_result.detections:
        app.state.metrics_service.record_detection(
            camera_id,
            detection.class_name,
            detection.confidence
        )

    # Generate traffic summary
    traffic_summary = await app.state.traffic_service.get_traffic_summary(detection_result)

    # Update traffic metrics
    app.state.metrics_service.update_traffic_metrics(
        camera_id,
        traffic_summary.vehicle_count,
        traffic_summary.congestion_score,
        traffic_summary.average_speed,
        detection_result.fps
    )

    # Publish events
    await app.state.event_service.create_event(
        event_type=EventType.FRAME_RECEIVED,
        message=f"Frame {detection_result.frame_id} received",
        camera_id=camera_id,
        severity="info",
        metadata={"frame_id": detection_result.frame_id}
    )

    await app.state.event_service.create_event(
        event_type=EventType.DETECTION_COMPLETED,
        message=f"Detected {detection_result.vehicle_count} vehicles",
        camera_id=camera_id,
        severity="info",
        metadata={
            "vehicle_count": detection_result.vehicle_count,
            "inference_time_ms": detection_result.inference_time_ms
        }
    )

    # Alert on high congestion
    if traffic_summary.congestion_score > 0.7:
        await app.state.event_service.create_event(
            event_type=EventType.CONGESTION_ALERT,
            message=f"High congestion: {traffic_summary.vehicle_count} vehicles",
            camera_id=camera_id,
            severity="warning",
            metadata={
                "congestion_score": traffic_summary.congestion_score,
                "vehicle_count": traffic_summary.vehicle_count
            }
        )

    # Alert on high latency
    if detection_result.inference_time_ms > 40:
        await app.state.event_service.create_event(
            event_type=EventType.MODEL_LATENCY_WARNING,
            message=f"High inference latency: {detection_result.inference_time_ms:.1f}ms",
            camera_id=camera_id,
            severity="warning",
            metadata={"inference_time_ms": detection_result.inference_time_ms}
        )

    return detection_result


# Traffic endpoints
@app.get("/api/traffic/summary", response_model=TrafficSummary, tags=["Traffic"])
async def get_traffic_summary(camera_id: str):
    """Get current traffic summary for a camera"""
    detection_result = await app.state.detection_service.get_latest_detection(camera_id)
    traffic_summary = await app.state.traffic_service.get_traffic_summary(detection_result)
    return traffic_summary


@app.get("/api/traffic/timeseries", response_model=TrafficTimeSeries, tags=["Traffic"])
async def get_traffic_timeseries(
    camera_id: str,
    metric: str = "vehicle_count",
    duration_minutes: int = 30,
    interval_seconds: int = 60
):
    """Get traffic time series data"""
    timeseries = await app.state.traffic_service.get_timeseries(
        camera_id=camera_id,
        metric=metric,
        duration_minutes=duration_minutes,
        interval_seconds=interval_seconds
    )
    return timeseries


# Event endpoints
@app.get("/api/events", response_model=List[Event], tags=["Events"])
async def get_events(limit: int = 100, event_type: Optional[EventType] = None):
    """Get recent events"""
    events = await app.state.event_service.get_recent_events(limit=limit, event_type=event_type)
    return events


@app.get("/api/events/stream", tags=["Events"])
async def event_stream():
    """Server-Sent Events stream for real-time events"""

    async def event_generator():
        async for event in app.state.event_service.subscribe():
            # Record event metric
            app.state.metrics_service.record_event(event.event_type.value, event.severity)

            yield {
                "event": event.event_type.value,
                "data": event.model_dump_json()
            }

    return EventSourceResponse(event_generator())


# Video analysis endpoint (simulated)
@app.post("/api/video/analyze", response_model=DetectionResult, tags=["Video"])
async def analyze_video(camera_id: str):
    """Analyze video feed and return detections"""
    return await get_latest_detections(camera_id)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
