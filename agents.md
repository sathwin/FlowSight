# Agent Notes — FlowSight

Guidance for AI agents and developers continuing work on this repository.

## Project Snapshot

- **Product**: Real-time traffic intelligence platform — simulated YOLOv8 vehicle detection, live traffic metrics, SSE event stream, alerts, and system health.
- **Frontend**: React 18 + TypeScript + Vite + Tailwind (`frontend/`). Pages: `Overview.tsx`, `Dashboard.tsx`, `LiveDetection.tsx`, `Alerts.tsx`, `HealthPage.tsx`. Dark theme driven by CSS variables in `frontend/src/index.css`.
- **Backend**: FastAPI (`backend/main.py`) with service classes in `backend/services/` (camera, detection, traffic, event, metrics). Structured JSON logging, Prometheus metrics, SSE via `sse-starlette`.
- **Infra**: Docker Compose (backend :8000, frontend :3000, Redis, Kafka/Zookeeper, Prometheus :9090, Grafana :3001), `k8s/` Kustomize base + overlays, `monitoring/` configs, `ingestion/` and `inference/` Kafka/ML scaffolds.

## Architecture Conventions

- The CV pipeline is **simulated**: `DetectionService` generates realistic random detections; `EventService.generate_sample_events` continuously emits pipeline events for the SSE stream. Interfaces are designed so real YOLOv8/ONNX inference can replace simulation (see `ml/README.md` and `docs/MODEL_SERVING.md`).
- Frontend polls REST endpoints every ~5s and subscribes to `/api/events/stream` for live events.
- CORS origins are env-driven: `FLOWSIGHT_CORS_ORIGINS` (comma-separated), defaulting to `http://localhost:3000,http://localhost:5173`.

## Change Log (2026-07 polish pass)

### Frontend
- `pages/Overview.tsx`: removed the fabricated "Frames Processed" figure (`totalFrames * 1247`). The card now shows a real cumulative counter (`framesProcessedRef`) that accumulates polled detection frames since page load, formatted with `toLocaleString()`; subtitle changed to "Since session start".

### Backend
- `main.py`: CORS no longer uses `allow_origins=["*"]`. Origins come from `FLOWSIGHT_CORS_ORIGINS` with local-dev defaults. Set this env var when deploying the frontend to another origin.
- `services/event_service.py`: docstring reworded (no "demo purposes").
- `requirements.txt`: rewritten. Removed `asyncio==3.4.3` (a broken PyPI package that shadows the stdlib module) and unused heavy pins (`numpy`, `opencv-python`, `pillow`, `redis`, `kafka-python`, `pydantic-settings`, `python-multipart`) — none are imported by backend code; `ingestion/` and `inference/` keep their own requirements files. Runtime deps now use modern flexible pins compatible with Python 3.11 (Docker) through 3.13 (local). Test deps (`pytest`, `pytest-asyncio`, `httpx`) added so `pip install -r requirements.txt && pytest` works out of the box.
- `Dockerfile`: dropped the gcc/libgl apt layer (only needed for the removed opencv pin) and fixed the HEALTHCHECK, which imported `requests` — a package that was never installed — so container health checks always failed. It now uses stdlib `urllib.request`.
- `tests/test_api.py`: migrated to the httpx ≥0.27 API (`ASGITransport(app=app)` instead of the removed `AsyncClient(app=...)`). `test_cors_headers` now sends a real preflight (`Origin` + `Access-Control-Request-Method`); a bare OPTIONS never receives CORS headers from Starlette. 10/10 tests pass.

### Docs
- `README.md`: removed "demo-ready" framing and the "Built for Recruiters" callout; removed the Screenshots section (images under `docs/screenshots/` never existed — only `.gitkeep`); real clone URL added; security section now references `FLOWSIGHT_CORS_ORIGINS`; footer reworded.
- `RECRUITER_NOTES.md` and `IMPROVEMENTS.md`: deleted.
- `ml/README.md`: "current demo" → "current implementation".

## Verification

- Frontend: `cd frontend && npm install && npm run build`
- Backend: `cd backend && pip install -r requirements.txt && pytest`
- Full stack: `docker-compose up -d` then open http://localhost:3000

## Known Gaps / Next Steps

- Detection/inference is simulated; wire a real ONNX model in `inference/` (steps in `ml/README.md`).
- `/health` returns hardcoded per-service latencies/statuses; replace with real dependency probes (Redis ping, event-loop lag).
- `droppedFrames` is always 0 in the Overview page; surface a real counter from the backend if frame-drop tracking is added.
- Kafka services in compose are scaffolding; the API's event stream is in-process, not Kafka-backed.
- No auth; see README Security Considerations before public deployment.
- `datetime.utcnow()` is used throughout services/models; deprecated in Python 3.12+ (warnings in tests). Migrate to `datetime.now(timezone.utc)`.
- Add real screenshots to `docs/screenshots/` and restore a Screenshots section in the README.

## Guardrails

- Never label the project a "demo" in UI or documentation. Say "simulated pipeline" / "local development configuration" where accuracy requires it.
- Do not add AI co-author trailers or AI attribution to commits or repo metadata.
- Do not display fabricated metrics in the UI; derive every number from API data or clearly bounded simulation.
- Verify frontend build and backend tests before pushing.
