import { formatDistanceToNow } from 'date-fns';

export const formatSpeed = (speed: number | undefined): string => {
  if (speed === undefined || speed === null) return 'N/A';
  return `${speed.toFixed(1)} km/h`;
};

export const formatConfidence = (confidence: number): string => {
  return `${(confidence * 100).toFixed(1)}%`;
};

export const formatLatency = (latency: number): string => {
  return `${latency.toFixed(1)}ms`;
};

export const formatFPS = (fps: number): string => {
  return `${fps.toFixed(1)} FPS`;
};

export const formatCongestionScore = (score: number): string => {
  return `${(score * 100).toFixed(0)}%`;
};

export const formatTimestamp = (timestamp: string): string => {
  try {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  } catch {
    return timestamp;
  }
};

export const getCongestionColor = (
  level: 'low' | 'moderate' | 'high' | 'severe'
): string => {
  switch (level) {
    case 'low':
      return 'text-green-600 bg-green-100';
    case 'moderate':
      return 'text-yellow-600 bg-yellow-100';
    case 'high':
      return 'text-orange-600 bg-orange-100';
    case 'severe':
      return 'text-red-600 bg-red-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

export const getSeverityColor = (
  severity: 'info' | 'warning' | 'error' | 'critical'
): string => {
  switch (severity) {
    case 'info':
      return 'text-blue-600 bg-blue-100';
    case 'warning':
      return 'text-yellow-600 bg-yellow-100';
    case 'error':
      return 'text-orange-600 bg-orange-100';
    case 'critical':
      return 'text-red-600 bg-red-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

export const getStatusColor = (status: 'online' | 'offline' | 'maintenance'): string => {
  switch (status) {
    case 'online':
      return 'text-green-600 bg-green-100';
    case 'offline':
      return 'text-red-600 bg-red-100';
    case 'maintenance':
      return 'text-yellow-600 bg-yellow-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

export const getVehicleTypeColor = (vehicleType: string): string => {
  const colors: Record<string, string> = {
    car: '#3b82f6',
    truck: '#f59e0b',
    bus: '#8b5cf6',
    motorcycle: '#ec4899',
    van: '#10b981',
  };
  return colors[vehicleType] || '#6b7280';
};
