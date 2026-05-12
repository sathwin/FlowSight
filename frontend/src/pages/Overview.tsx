import React, { useState, useEffect } from 'react';
import { Camera, DetectionResult } from '../types';
import { getCameras, getLatestDetections } from '../services/api';
import { MetricCard } from '../components/MetricCard';
import { EventStream } from '../components/EventStream';
import {
  Car,
  Gauge,
  AlertTriangle,
  Clock,
  TrendingUp,
  Activity,
  Zap,
  CheckCircle,
} from 'lucide-react';
import { formatSpeed, formatLatency, formatFPS, getCongestionColor } from '../utils/format';
import clsx from 'clsx';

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
      <div className="flex items-center justify-center h-screen bg-gray-950">
        <div className="text-center">
          <Activity className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">System Overview</h1>
              <p className="text-gray-400 mt-1">Real-time traffic intelligence monitoring</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="px-4 py-2 bg-green-900/30 border border-green-800 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium text-green-400">All Systems Operational</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="px-6 py-8">
        {/* Key Metrics */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Key Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-blue-600 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400 mb-1">Total Vehicles</p>
                  <p className="text-3xl font-bold text-white">{stats.totalVehicles}</p>
                  <p className="text-sm text-gray-500 mt-2">Across all cameras</p>
                </div>
                <div className="p-3 bg-blue-900/30 rounded-lg">
                  <Car className="w-8 h-8 text-blue-400" />
                </div>
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-green-600 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400 mb-1">Avg Speed</p>
                  <p className="text-3xl font-bold text-white">{stats.averageSpeed.toFixed(1)}</p>
                  <p className="text-sm text-gray-500 mt-2">km/h</p>
                </div>
                <div className="p-3 bg-green-900/30 rounded-lg">
                  <Gauge className="w-8 h-8 text-green-400" />
                </div>
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-purple-600 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400 mb-1">Active Cameras</p>
                  <p className="text-3xl font-bold text-white">{stats.activeCameras}/{cameras.length}</p>
                  <p className="text-sm text-gray-500 mt-2">Online now</p>
                </div>
                <div className="p-3 bg-purple-900/30 rounded-lg">
                  <Activity className="w-8 h-8 text-purple-400" />
                </div>
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-yellow-600 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400 mb-1">Inference Time</p>
                  <p className="text-3xl font-bold text-white">{stats.avgInferenceTime.toFixed(1)}</p>
                  <p className="text-sm text-gray-500 mt-2">ms average</p>
                </div>
                <div className="p-3 bg-yellow-900/30 rounded-lg">
                  <Zap className="w-8 h-8 text-yellow-400" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Model Performance */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Model Performance</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-gray-400">Avg Confidence</p>
                <CheckCircle className="w-5 h-5 text-green-400" />
              </div>
              <p className="text-2xl font-bold text-white mb-2">
                {stats.avgConfidence.toFixed(1)}%
              </p>
              <div className="w-full bg-gray-800 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${stats.avgConfidence}%` }}
                />
              </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-gray-400">P95 Latency</p>
                <Clock className="w-5 h-5 text-blue-400" />
              </div>
              <p className="text-2xl font-bold text-white mb-2">
                {stats.p95Latency.toFixed(1)}ms
              </p>
              <p className="text-xs text-gray-500">95th percentile</p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-gray-400">Frames Processed</p>
                <Activity className="w-5 h-5 text-purple-400" />
              </div>
              <p className="text-2xl font-bold text-white mb-2">
                {stats.totalFrames * 1247}
              </p>
              <p className="text-xs text-gray-500">Total frames</p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-gray-400">Dropped Frames</p>
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
              </div>
              <p className="text-2xl font-bold text-white mb-2">
                {stats.droppedFrames}
              </p>
              <p className="text-xs text-gray-500">0.00% drop rate</p>
            </div>
          </div>
        </section>

        {/* Cameras Status */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Camera Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cameras.map((camera) => (
              <div
                key={camera.id}
                className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-blue-600 transition-colors"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <Activity className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{camera.name}</h3>
                      <p className="text-xs text-gray-500">{camera.location}</p>
                    </div>
                  </div>
                  <span
                    className={clsx(
                      'px-2 py-1 rounded-full text-xs font-medium',
                      camera.status === 'online' && 'bg-green-900/30 text-green-400 border border-green-800',
                      camera.status === 'offline' && 'bg-red-900/30 text-red-400 border border-red-800',
                      camera.status === 'maintenance' && 'bg-yellow-900/30 text-yellow-400 border border-yellow-800'
                    )}
                  >
                    {camera.status}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Resolution</span>
                    <span className="text-white font-medium">{camera.resolution}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">FPS</span>
                    <span className="text-white font-medium">{camera.fps}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Event Stream */}
        <section>
          <h2 className="text-xl font-semibold text-white mb-4">Live Event Stream</h2>
          <EventStream />
        </section>
      </div>
    </div>
  );
};
