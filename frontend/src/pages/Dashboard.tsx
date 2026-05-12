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
  TrendingUp,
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
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Activity className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading FlowSight...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">FlowSight</h1>
              <p className="text-sm text-gray-600">Real-Time Traffic Intelligence</p>
            </div>
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span>Auto-refresh</span>
              </label>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Camera Selection */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Camera Feeds</h2>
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
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Live Detection: {selectedCamera.name}
              </h2>
              <DetectionVisualizer detectionResult={detectionResult} />
            </section>

            {/* Metrics */}
            <section className="mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Metrics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Vehicle Count"
                  value={trafficSummary.vehicle_count}
                  icon={Car}
                  subtitle="Current vehicles in frame"
                  color="blue"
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
                        'px-2 py-1 rounded-full text-xs font-medium',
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
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Analytics (Last 30 min)</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {timeSeriesData.vehicleCount && (
                  <TrafficChart
                    timeSeries={timeSeriesData.vehicleCount}
                    type="line"
                    color="#3b82f6"
                  />
                )}
                {timeSeriesData.avgSpeed && (
                  <TrafficChart
                    timeSeries={timeSeriesData.avgSpeed}
                    type="line"
                    color="#10b981"
                  />
                )}
                {timeSeriesData.congestion && (
                  <TrafficChart
                    timeSeries={timeSeriesData.congestion}
                    type="bar"
                    color="#f59e0b"
                  />
                )}

                {/* Confidence Distribution */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Vehicle Types
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(trafficSummary.vehicles_by_type).map(([type, count]) => (
                      <div key={type}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700 capitalize">
                            {type}
                          </span>
                          <span className="text-sm font-bold text-gray-900">{count}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{
                              width: `${(count / trafficSummary.vehicle_count) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Event Stream */}
            <section>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Event Stream</h2>
              <EventStream />
            </section>
          </>
        )}
      </div>
    </div>
  );
};
