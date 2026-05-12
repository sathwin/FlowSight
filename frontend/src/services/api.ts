import axios from 'axios';
import type {
  Camera,
  DetectionResult,
  TrafficSummary,
  TrafficTimeSeries,
  Event,
  HealthStatus,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Health endpoints
export const getHealth = async (): Promise<HealthStatus> => {
  const response = await api.get('/health');
  return response.data;
};

// Camera endpoints
export const getCameras = async (): Promise<Camera[]> => {
  const response = await api.get('/api/cameras');
  return response.data;
};

export const getCamera = async (cameraId: string): Promise<Camera> => {
  const response = await api.get(`/api/cameras/${cameraId}`);
  return response.data;
};

// Detection endpoints
export const getLatestDetections = async (
  cameraId: string
): Promise<DetectionResult> => {
  const response = await api.get('/api/detections/latest', {
    params: { camera_id: cameraId },
  });
  return response.data;
};

// Traffic endpoints
export const getTrafficSummary = async (
  cameraId: string
): Promise<TrafficSummary> => {
  const response = await api.get('/api/traffic/summary', {
    params: { camera_id: cameraId },
  });
  return response.data;
};

export const getTrafficTimeSeries = async (
  cameraId: string,
  metric: string = 'vehicle_count',
  durationMinutes: number = 30,
  intervalSeconds: number = 60
): Promise<TrafficTimeSeries> => {
  const response = await api.get('/api/traffic/timeseries', {
    params: {
      camera_id: cameraId,
      metric,
      duration_minutes: durationMinutes,
      interval_seconds: intervalSeconds,
    },
  });
  return response.data;
};

// Event endpoints
export const getEvents = async (
  limit: number = 100,
  eventType?: string
): Promise<Event[]> => {
  const response = await api.get('/api/events', {
    params: {
      limit,
      event_type: eventType,
    },
  });
  return response.data;
};

// Event stream (Server-Sent Events)
export const subscribeToEvents = (
  onEvent: (event: Event) => void,
  onError?: (error: Error) => void
): EventSource => {
  const eventSource = new EventSource(`${API_BASE_URL}/api/events/stream`);

  eventSource.addEventListener('frame_received', (e) => {
    onEvent(JSON.parse(e.data));
  });

  eventSource.addEventListener('detection_completed', (e) => {
    onEvent(JSON.parse(e.data));
  });

  eventSource.addEventListener('congestion_alert', (e) => {
    onEvent(JSON.parse(e.data));
  });

  eventSource.addEventListener('model_latency_warning', (e) => {
    onEvent(JSON.parse(e.data));
  });

  eventSource.onerror = (error) => {
    console.error('EventSource error:', error);
    if (onError) {
      onError(new Error('Event stream connection failed'));
    }
  };

  return eventSource;
};

export default api;
