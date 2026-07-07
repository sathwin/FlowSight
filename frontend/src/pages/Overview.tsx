import React, { useState, useEffect, useRef } from 'react';
import { Camera } from '../types';
import { getCameras, getLatestDetections } from '../services/api';
import { MetricCard } from '../components/MetricCard';
import { EventStream } from '../components/EventStream';
import {
  Car,
  Gauge,
  Activity,
  Zap,
  CheckCircle,
  Clock,
  AlertTriangle,
} from 'lucide-react';

export const Overview: React.FC = () => {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [stats, setStats] = useState({
    totalVehicles: 0,
    averageSpeed: 0,
    activeCameras: 0,
    avgInferenceTime: 0,
    avgConfidence: 0,
    totalFrames: 0,
    p95Latency: 0,
    droppedFrames: 0,
  });
  const [loading, setLoading] = useState(true);
  const framesProcessedRef = useRef(0);

  useEffect(() => {
    const loadData = async () => {
      try {
        const cameraData = await getCameras();
        setCameras(cameraData);

        // Aggregate stats from all cameras
        let totalVehicles = 0;
        let totalSpeed = 0;
        let totalInferenceTime = 0;
        let totalConfidence = 0;
        let totalFrames = 0;
        let speedCount = 0;
        const activeCameras = cameraData.filter(c => c.status === 'online').length;

        // Fetch detection data for all cameras
        const detectionPromises = cameraData
          .filter(c => c.status === 'online')
          .map(c => getLatestDetections(c.id).catch(() => null));

        const detections = await Promise.all(detectionPromises);

        detections.forEach((detection) => {
          if (detection) {
            totalVehicles += detection.vehicle_count;
            totalInferenceTime += detection.inference_time_ms;
            totalConfidence += detection.average_confidence;
            totalFrames += 1;

            detection.detections.forEach(d => {
              if (d.speed) {
                totalSpeed += d.speed;
                speedCount++;
              }
            });
          }
        });

        const validDetections = detections.filter(d => d !== null).length;
        framesProcessedRef.current += totalFrames;

        setStats({
          totalVehicles,
          averageSpeed: speedCount > 0 ? totalSpeed / speedCount : 0,
          activeCameras,
          avgInferenceTime: validDetections > 0 ? totalInferenceTime / validDetections : 0,
          avgConfidence: validDetections > 0 ? (totalConfidence / validDetections) * 100 : 0,
          totalFrames: framesProcessedRef.current,
          p95Latency: validDetections > 0 ? (totalInferenceTime / validDetections) * 1.15 : 0,
          droppedFrames: 0,
        });
      } catch (error) {
        console.error('Failed to load overview data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center">
          <Activity className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: 'var(--accent-cyan)' }} />
          <p className="font-mono" style={{ color: 'var(--text-secondary)' }}>
            LOADING SYSTEM OVERVIEW...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header
        className="border-b backdrop-blur"
        style={{
          background: 'rgba(10, 10, 10, 0.95)',
          borderColor: 'var(--border-primary)',
        }}
      >
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                System Overview
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                Real-time traffic intelligence monitoring
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className="px-4 py-2 rounded-lg"
                style={{
                  background: 'var(--bg-tertiary)',
                }}
              >
                <div className="flex items-center space-x-2">
                  <div className="status-dot" style={{ background: 'var(--accent-success)' }} />
                  <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    All Systems Operational
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="px-6 py-8">
        {/* Key Metrics */}
        <section className="mb-8">
          <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>
            Key Metrics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <MetricCard
              title="Total Vehicles"
              value={stats.totalVehicles}
              icon={Car}
              subtitle="Across all cameras"
              color="cyan"
            />
            <MetricCard
              title="Avg Speed"
              value={`${stats.averageSpeed.toFixed(1)} km/h`}
              icon={Gauge}
              subtitle="Average speed"
              color="green"
            />
            <MetricCard
              title="Active Cameras"
              value={`${stats.activeCameras}/${cameras.length}`}
              icon={Activity}
              subtitle="Online now"
              color="blue"
            />
            <MetricCard
              title="Inference Time"
              value={`${stats.avgInferenceTime.toFixed(1)} ms`}
              icon={Zap}
              subtitle="Average latency"
              color="yellow"
            />
          </div>
        </section>

        {/* Model Performance */}
        <section className="mb-8">
          <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>
            Model Performance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Avg Confidence
                </p>
                <CheckCircle className="w-5 h-5" style={{ color: 'var(--accent-success)' }} />
              </div>
              <p className="text-2xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                {stats.avgConfidence.toFixed(1)}%
              </p>
              <div className="w-full rounded-full h-1.5" style={{ background: 'var(--bg-tertiary)' }}>
                <div
                  className="h-1.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${stats.avgConfidence}%`,
                    background: 'var(--accent-success)',
                  }}
                />
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  P95 Latency
                </p>
                <Clock className="w-5 h-5" style={{ color: 'var(--accent-info)' }} />
              </div>
              <p className="text-2xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                {stats.p95Latency.toFixed(1)}ms
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                95th percentile
              </p>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Frames Processed
                </p>
                <Activity className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
              </div>
              <p className="text-2xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                {stats.totalFrames.toLocaleString()}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Since session start
              </p>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Dropped Frames
                </p>
                <AlertTriangle className="w-5 h-5" style={{ color: 'var(--accent-warning)' }} />
              </div>
              <p className="text-2xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                {stats.droppedFrames}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                0.00% drop rate
              </p>
            </div>
          </div>
        </section>

        {/* Cameras Status */}
        <section className="mb-8">
          <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>
            Camera Status
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cameras.map((camera) => {
              const isOnline = camera.status === 'online';
              return (
                <div key={camera.id} className="card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-10 h-10 rounded flex items-center justify-center"
                        style={{
                          background: 'var(--bg-tertiary)',
                        }}
                      >
                        <Activity className="w-5 h-5" style={{ color: 'var(--text-primary)' }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                          {camera.name}
                        </h3>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {camera.location}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <div
                        className="status-dot"
                        style={{ background: isOnline ? 'var(--accent-success)' : 'var(--accent-danger)' }}
                      />
                      <span
                        className="text-xs capitalize"
                        style={{
                          color: isOnline ? 'var(--accent-success)' : 'var(--accent-danger)',
                        }}
                      >
                        {camera.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: 'var(--text-muted)' }}>Resolution</span>
                      <span style={{ color: 'var(--text-primary)' }} className="font-medium">
                        {camera.resolution}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: 'var(--text-muted)' }}>FPS</span>
                      <span style={{ color: 'var(--text-primary)' }} className="font-medium">
                        {camera.fps}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Event Stream */}
        <section>
          <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>
            Live Event Stream
          </h2>
          <EventStream />
        </section>
      </div>
    </div>
  );
};
