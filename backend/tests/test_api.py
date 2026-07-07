import pytest
from httpx import ASGITransport, AsyncClient
from main import app

transport = ASGITransport(app=app)


@pytest.mark.asyncio
async def test_health_endpoint():
    """Test health check endpoint"""
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/health")

        assert response.status_code == 200
        data = response.json()

        assert data["status"] in ["healthy", "degraded", "unhealthy"]
        assert "uptime_seconds" in data
        assert "version" in data
        assert "services" in data


@pytest.mark.asyncio
async def test_get_cameras():
    """Test get all cameras endpoint"""
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/cameras")

        assert response.status_code == 200
        cameras = response.json()

        assert isinstance(cameras, list)
        assert len(cameras) > 0

        # Validate camera structure
        camera = cameras[0]
        assert "id" in camera
        assert "name" in camera
        assert "location" in camera
        assert "status" in camera


@pytest.mark.asyncio
async def test_get_specific_camera():
    """Test get specific camera endpoint"""
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Get first camera
        response = await client.get("/api/cameras")
        cameras = response.json()
        camera_id = cameras[0]["id"]

        # Get specific camera
        response = await client.get(f"/api/cameras/{camera_id}")

        assert response.status_code == 200
        camera = response.json()

        assert camera["id"] == camera_id
        assert "name" in camera


@pytest.mark.asyncio
async def test_get_camera_not_found():
    """Test get non-existent camera"""
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/cameras/invalid_id")

        assert response.status_code == 404


@pytest.mark.asyncio
async def test_get_latest_detections():
    """Test get latest detections endpoint"""
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/detections/latest?camera_id=cam_001")

        assert response.status_code == 200
        data = response.json()

        assert "camera_id" in data
        assert "detections" in data
        assert "vehicle_count" in data
        assert "inference_time_ms" in data
        assert isinstance(data["detections"], list)


@pytest.mark.asyncio
async def test_get_traffic_summary():
    """Test get traffic summary endpoint"""
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/traffic/summary?camera_id=cam_001")

        assert response.status_code == 200
        data = response.json()

        assert "camera_id" in data
        assert "vehicle_count" in data
        assert "average_speed" in data
        assert "congestion_score" in data
        assert "congestion_level" in data


@pytest.mark.asyncio
async def test_get_traffic_timeseries():
    """Test get traffic time series endpoint"""
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get(
            "/api/traffic/timeseries?camera_id=cam_001&metric=vehicle_count"
        )

        assert response.status_code == 200
        data = response.json()

        assert "metric" in data
        assert "data_points" in data
        assert isinstance(data["data_points"], list)


@pytest.mark.asyncio
async def test_metrics_endpoint():
    """Test Prometheus metrics endpoint"""
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/metrics")

        assert response.status_code == 200
        assert "text/plain" in response.headers["content-type"]

        # Check for key metrics
        content = response.text
        assert "flowsight_requests_total" in content
        assert "flowsight_vehicle_count" in content


@pytest.mark.asyncio
async def test_request_timing_header():
    """Test that X-Process-Time header is added"""
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/health")

        assert "X-Process-Time" in response.headers
        assert "X-Request-ID" in response.headers


@pytest.mark.asyncio
async def test_cors_headers():
    """Test CORS headers are present"""
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.options(
            "/api/cameras",
            headers={
                "Origin": "http://localhost:3000",
                "Access-Control-Request-Method": "GET",
            },
        )

        assert response.status_code == 200
        assert "access-control-allow-origin" in response.headers
