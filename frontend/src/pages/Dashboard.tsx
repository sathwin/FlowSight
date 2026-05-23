import React, { useState, useEffect } from 'react';
import { Camera, DetectionResult, TrafficSummary, TrafficTimeSeries } from '../types';
import { getCameras, getLatestDetections, getTrafficSummary, getTrafficTimeSeries } from '../services/api';
import { CameraCard } from '../components/CameraCard';
import { MetricCard } from '../components/MetricCard';
import { DetectionVisualizer } from '../components/DetectionVisualizer';
import { EventStream } from '../components/EventStream';
import { TrafficChart } from '../components/TrafficChart';
import {
  Car,
  Gauge,
  AlertTriangle,
  Clock,
  Activity,
} from 'lucide-react';
import {
  formatSpeed,
  formatLatency,
  formatFPS,
  formatCongestionScore,
  getCongestionColor,
} from '../utils/format';
import clsx from 'clsx';

export const Dashboard: React.FC = () => {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [trafficSummary, setTrafficSummary] = useState<TrafficSummary | null>(null);
  const [timeSeriesData, setTimeSeriesData] = useState<{
    vehicleCount: TrafficTimeSeries | null;
    avgSpeed: TrafficTimeSeries | null;
    congestion: TrafficTimeSeries | null;
  }>({
    vehicleCount: null,
    avgSpeed: null,
    congestion: null,
  });
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Load cameras
  useEffect(() => {
    const loadCameras = async () => {
      try {
        const data = await getCameras();
        setCameras(data);
        if (data.length > 0 && !selectedCamera) {
          setSelectedCamera(data[0]);
        }
      } catch (error) {
        console.error('Failed to load cameras:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCameras();
  }, []);

  // Load detection data for selected camera
  useEffect(() => {
    if (!selectedCamera) return;

    const loadData = async () => {
      try {
        const [detection, summary, vehicleTs, speedTs, congestionTs] = await Promise.all([
          getLatestDetections(selectedCamera.id),
          getTrafficSummary(selectedCamera.id),
          getTrafficTimeSeries(selectedCamera.id, 'vehicle_count', 30, 60),
          getTrafficTimeSeries(selectedCamera.id, 'average_speed', 30, 60),
          getTrafficTimeSeries(selectedCamera.id, 'congestion_score', 30, 60),
        ]);

        setDetectionResult(detection);
        setTrafficSummary(summary);
        setTimeSeriesData({
          vehicleCount: vehicleTs,
          avgSpeed: speedTs,
          congestion: congestionTs,
        });
      } catch (error) {
        console.error('Failed to load detection data:', error);
      }
    };

    loadData();

    // Auto-refresh every 3 seconds
    if (autoRefresh) {
      const interval = setInterval(loadData, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedCamera, autoRefresh]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center">
          <Activity className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: 'var(--accent-cyan)' }} />
          <p className="font-mono" style={{ color: 'var(--text-secondary)' }}>
            INITIALIZING FLOWSIGHT...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header
        className="border-b sticky top-0 z-10 backdrop-blur"
        style={{
          background: 'rgba(10, 10, 10, 0.95)',
          borderColor: 'var(--border-primary)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                Dashboard
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                Real-time traffic monitoring
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2 text-sm">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="rounded"
                />
                <span style={{ color: 'var(--text-secondary)' }}>Auto-refresh</span>
              </label>
              <div
                className="px-3 py-1.5 rounded flex items-center space-x-2"
                style={{
                  background: 'var(--bg-tertiary)',
                }}
              >
                <div
                  className="status-dot"
                  style={{ background: 'var(--accent-success)' }}
                />
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Online
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Camera Selection */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Camera Feeds
            </h2>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {cameras.length} active
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {cameras.map((camera) => (
              <CameraCard
                key={camera.id}
                camera={camera}
                selected={selectedCamera?.id === camera.id}
                onClick={() => setSelectedCamera(camera)}
              />
            ))}
          </div>
        </section>

        {selectedCamera && detectionResult && trafficSummary && (
          <>
            {/* Current Detection View */}
            <section className="mb-8">
              <div className="flex items-center space-x-3 mb-4">
                <h2 className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  Live Detection
                </h2>
                <span
                  className="px-2 py-1 rounded text-xs"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {selectedCamera.name}
                </span>
              </div>
              <DetectionVisualizer detectionResult={detectionResult} />
            </section>

            {/* Metrics */}
            <section className="mb-8">
              <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>
                Key Metrics
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Vehicle Count"
                  value={trafficSummary.vehicle_count}
                  icon={Car}
                  subtitle="Current vehicles in frame"
                  color="cyan"
                />
                <MetricCard
                  title="Average Speed"
                  value={formatSpeed(trafficSummary.average_speed)}
                  icon={Gauge}
                  subtitle="Current average speed"
                  color="green"
                />
                <MetricCard
                  title="Congestion Score"
                  value={formatCongestionScore(trafficSummary.congestion_score)}
                  icon={AlertTriangle}
                  subtitle={
                    <span
                      className={clsx(
                        'px-2 py-1 rounded-full text-xs font-mono font-bold',
                        getCongestionColor(trafficSummary.congestion_level)
                      )}
                    >
                      {trafficSummary.congestion_level.toUpperCase()}
                    </span>
                  }
                  color="yellow"
                />
                <MetricCard
                  title="Inference Latency"
                  value={formatLatency(detectionResult.inference_time_ms)}
                  icon={Clock}
                  subtitle={formatFPS(detectionResult.fps)}
                  color="purple"
                />
              </div>
            </section>

            {/* Analytics Charts */}
            <section className="mb-8">
              <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>
                Analytics • Last 30 Minutes
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {timeSeriesData.vehicleCount && (
                  <TrafficChart
                    timeSeries={timeSeriesData.vehicleCount}
                    type="line"
                    color="#00d4ff"
                  />
                )}
                {timeSeriesData.avgSpeed && (
                  <TrafficChart
                    timeSeries={timeSeriesData.avgSpeed}
                    type="line"
                    color="#00ff88"
                  />
                )}
                {timeSeriesData.congestion && (
                  <TrafficChart
                    timeSeries={timeSeriesData.congestion}
                    type="bar"
                    color="#ffaa00"
                  />
                )}

                {/* Vehicle Types Distribution */}
                <div className="card p-6">
                  <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>
                    Vehicle Types
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(trafficSummary.vehicles_by_type).map(([type, count]) => {
                      const percentage = (count / trafficSummary.vehicle_count) * 100;
                      return (
                        <div key={type}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs capitalize" style={{ color: 'var(--text-secondary)' }}>
                              {type}
                            </span>
                            <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                              {count}
                            </span>
                          </div>
                          <div className="w-full rounded-full h-1.5" style={{ background: 'var(--bg-tertiary)' }}>
                            <div
                              className="h-1.5 rounded-full transition-all duration-500"
                              style={{
                                width: `${percentage}%`,
                                background: 'var(--text-primary)',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Event Stream */}
            <section>
              <h2 className="text-sm font-medium mb-4" style={{ color: 'var(--text-primary)' }}>
                Event Stream
              </h2>
              <EventStream />
            </section>
          </>
        )}
      </div>
    </div>
  );
};
