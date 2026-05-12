export interface Camera {
  id: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  status: 'online' | 'offline' | 'maintenance';
  stream_url?: string;
  thumbnail_url?: string;
  fps: number;
  resolution: string;
  last_seen?: string;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Detection {
  id: string;
  class_name: string;
  confidence: number;
  bounding_box: BoundingBox;
  speed?: number;
  direction?: string;
  tracking_id?: number;
}

export interface DetectionResult {
  camera_id: string;
  timestamp: string;
  frame_id: number;
  detections: Detection[];
  inference_time_ms: number;
  fps: number;
  frame_width: number;
  frame_height: number;
  vehicle_count: number;
  average_confidence: number;
}

export interface TrafficSummary {
  camera_id: string;
  timestamp: string;
  vehicle_count: number;
  average_speed: number;
  congestion_score: number;
  congestion_level: 'low' | 'moderate' | 'high' | 'severe';
  vehicles_by_type: Record<string, number>;
  lane_occupancy: number;
}

export interface TimeSeriesPoint {
  timestamp: string;
  value: number;
  camera_id: string;
}

export interface TrafficTimeSeries {
  metric: string;
  data_points: TimeSeriesPoint[];
  start_time: string;
  end_time: string;
  interval_seconds: number;
}

export type EventType =
  | 'frame_received'
  | 'detection_completed'
  | 'congestion_alert'
  | 'model_latency_warning'
  | 'camera_offline'
  | 'camera_online'
  | 'traffic_anomaly'
  | 'system_error';

export interface Event {
  id: string;
  event_type: EventType;
  timestamp: string;
  camera_id?: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  metadata: Record<string, any>;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  uptime_seconds: number;
  services: Record<string, ServiceHealth>;
}

export interface ServiceHealth {
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  latency_ms?: number;
  last_check: string;
  message?: string;
}
