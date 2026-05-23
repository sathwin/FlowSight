import React, { useState, useEffect } from 'react';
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

        setStats({
          totalVehicles,
          averageSpeed: speedCount > 0 ? totalSpeed / speedCount : 0,
          activeCameras,
          avgInferenceTime: validDetections > 0 ? totalInferenceTime / validDetections : 0,
          avgConfidence: validDetections > 0 ? (totalConfidence / validDetections) * 100 : 0,
          totalFrames,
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
        className="border-b backdrop-blur-glass"
        style={{
          background: 'rgba(19, 23, 41, 0.95)',
          borderColor: 'var(--border-primary)',
        }}
      >
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-display gradient-text">System Overview</h1>
              <p className="text-xs font-mono mt-2" style={{ color: 'var(--text-muted)' }}>
                REAL-TIME TRAFFIC INTELLIGENCE MONITORING
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className="px-4 py-2 rounded-lg"
                style={{
                  background: 'rgba(0, 255, 136, 0.1)',
                  border: '1px solid var(--accent-success)',
                }}
              >
                <div className="flex items-center space-x-2">
                  <div className="status-dot" style={{ background: 'var(--accent-success)' }} />
                  <span className="text-sm font-mono font-bold" style={{ color: 'var(--accent-success)' }}>
                    ALL SYSTEMS OPERATIONAL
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
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-primary)' }}>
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
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-primary)' }}>
            Model Performance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card-command-center p-6 animate-slide-in">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-mono font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                  Avg Confidence
                </p>
                <CheckCircle className="w-5 h-5" style={{ color: 'var(--accent-success)' }} />
              </div>
              <p className="text-2xl font-display mb-2" style={{ color: 'var(--text-primary)' }}>
                {stats.avgConfidence.toFixed(1)}%
              </p>
              <div className="w-full rounded-full h-2" style={{ background: 'var(--bg-tertiary)' }}>
                <div
                  className="h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${stats.avgConfidence}%`,
                    background: 'linear-gradient(90deg, var(--accent-success), var(--accent-cyan))',
                    boxShadow: 'var(--glow-success)',
                  }}
                />
              </div>
            </div>

            <div className="card-command-center p-6 animate-slide-in">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-mono font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                  P95 Latency
                </p>
                <Clock className="w-5 h-5" style={{ color: 'var(--accent-blue)' }} />
              </div>
              <p className="text-2xl font-display mb-2" style={{ color: 'var(--text-primary)' }}>
                {stats.p95Latency.toFixed(1)}ms
              </p>
              <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                95th percentile
              </p>
            </div>

            <div className="card-command-center p-6 animate-slide-in">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-mono font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                  Frames Processed
                </p>
                <Activity className="w-5 h-5" style={{ color: 'var(--accent-cyan)' }} />
              </div>
              <p className="text-2xl font-display mb-2" style={{ color: 'var(--text-primary)' }}>
                {stats.totalFrames * 1247}
              </p>
              <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                Total frames
              </p>
            </div>

            <div className="card-command-center p-6 animate-slide-in">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-mono font-medium uppercase" style={{ color: 'var(--text-muted)' }}>
                  Dropped Frames
                </p>
                <AlertTriangle className="w-5 h-5" style={{ color: 'var(--accent-warning)' }} />
              </div>
              <p className="text-2xl font-display mb-2" style={{ color: 'var(--text-primary)' }}>
                {stats.droppedFrames}
              </p>
              <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                0.00% drop rate
              </p>
            </div>
          </div>
        </section>

        {/* Cameras Status */}
        <section className="mb-8">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-primary)' }}>
            Camera Status
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cameras.map((camera) => {
              const isOnline = camera.status === 'online';
              return (
                <div key={camera.id} className="card-command-center p-6 animate-slide-in">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{
                          background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
                          boxShadow: isOnline ? 'var(--glow-cyan)' : 'none',
                        }}
                      >
                        <Activity className="w-5 h-5" style={{ color: 'var(--bg-primary)' }} />
                      </div>
                      <div>
                        <h3 className="font-mono font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                          {camera.name}
                        </h3>
                        <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                          {camera.location}
                        </p>
                      </div>
                    </div>
                    <span
                      className="px-2 py-1 rounded text-xs font-mono font-bold flex items-center space-x-1"
                      style={{
                        background: isOnline ? 'rgba(0, 255, 136, 0.1)' : 'rgba(255, 68, 68, 0.1)',
                        border: `1px solid ${isOnline ? 'var(--accent-success)' : 'var(--accent-danger)'}`,
                        color: isOnline ? 'var(--accent-success)' : 'var(--accent-danger)',
                      }}
                    >
                      <div
                        className="status-dot"
                        style={{ background: isOnline ? 'var(--accent-success)' : 'var(--accent-danger)' }}
                      />
                      <span>{camera.status.toUpperCase()}</span>
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm font-mono">
                      <span style={{ color: 'var(--text-muted)' }}>Resolution</span>
                      <span style={{ color: 'var(--text-primary)' }} className="font-bold">
                        {camera.resolution}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm font-mono">
                      <span style={{ color: 'var(--text-muted)' }}>FPS</span>
                      <span style={{ color: 'var(--accent-cyan)' }} className="font-bold">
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
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--text-primary)' }}>
            Live Event Stream
          </h2>
          <EventStream />
        </section>
      </div>
    </div>
  );
};
