import React, { useState, useEffect } from 'react';
import { Camera, DetectionResult } from '../types';
import { getCameras, getLatestDetections } from '../services/api';
import { DetectionVisualizer } from '../components/DetectionVisualizer';
import { Activity, Play, Pause, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

export const LiveDetection: React.FC = () => {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    if (!selectedCamera || !isPlaying) return;

    const loadDetections = async () => {
      try {
        const detection = await getLatestDetections(selectedCamera.id);
        setDetectionResult(detection);
      } catch (error) {
        console.error('Failed to load detections:', error);
      }
    };

    loadDetections();
    const interval = setInterval(loadDetections, 2000);
    return () => clearInterval(interval);
  }, [selectedCamera, isPlaying]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-950">
        <div className="text-center">
          <Activity className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading detection system...</p>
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
              <h1 className="text-3xl font-bold text-white">Live Detection</h1>
              <p className="text-gray-400 mt-1">Real-time vehicle detection and tracking</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={clsx(
                  'flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors',
                  isPlaying
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                )}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Resume</span>
                  </>
                )}
              </button>
              {selectedCamera && (
                <button
                  onClick={async () => {
                    const detection = await getLatestDetections(selectedCamera.id);
                    setDetectionResult(detection);
                  }}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Refresh</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Camera Selection */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-lg font-semibold text-white">Select Camera</h2>
            <div className="space-y-3">
              {cameras.map((camera) => (
                <button
                  key={camera.id}
                  onClick={() => setSelectedCamera(camera)}
                  className={clsx(
                    'w-full text-left p-4 rounded-lg border transition-all',
                    selectedCamera?.id === camera.id
                      ? 'bg-blue-900/30 border-blue-600'
                      : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-white text-sm">{camera.name}</h3>
                    <span
                      className={clsx(
                        'px-2 py-1 rounded-full text-xs font-medium',
                        camera.status === 'online' && 'bg-green-900/30 text-green-400',
                        camera.status === 'offline' && 'bg-red-900/30 text-red-400'
                      )}
                    >
                      {camera.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{camera.location}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Detection View */}
          <div className="lg:col-span-3 space-y-6">
            {selectedCamera && detectionResult ? (
              <>
                {/* Main Detection Display */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                  <div className="mb-4">
                    <h2 className="text-xl font-semibold text-white mb-2">
                      {selectedCamera.name}
                    </h2>
                    <p className="text-sm text-gray-400">{selectedCamera.location}</p>
                  </div>

                  <DetectionVisualizer detectionResult={detectionResult} />

                  {/* Detection Stats */}
                  <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gray-800 rounded-lg p-4">
                      <p className="text-xs text-gray-400 mb-1">Vehicles</p>
                      <p className="text-2xl font-bold text-white">
                        {detectionResult.vehicle_count}
                      </p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-4">
                      <p className="text-xs text-gray-400 mb-1">Confidence</p>
                      <p className="text-2xl font-bold text-white">
                        {(detectionResult.average_confidence * 100).toFixed(0)}%
                      </p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-4">
                      <p className="text-xs text-gray-400 mb-1">Latency</p>
                      <p className="text-2xl font-bold text-white">
                        {detectionResult.inference_time_ms.toFixed(1)}ms
                      </p>
                    </div>
                    <div className="bg-gray-800 rounded-lg p-4">
                      <p className="text-xs text-gray-400 mb-1">FPS</p>
                      <p className="text-2xl font-bold text-white">
                        {detectionResult.fps.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Detection List */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Detection Details ({detectionResult.detections.length})
                  </h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {detectionResult.detections.map((detection, idx) => (
                      <div
                        key={detection.id}
                        className="flex items-center justify-between p-3 bg-gray-800 rounded-lg"
                      >
                        <div className="flex items-center space-x-4">
                          <span className="text-sm font-medium text-gray-400">#{idx + 1}</span>
                          <div>
                            <p className="text-sm font-medium text-white capitalize">
                              {detection.class_name}
                            </p>
                            <p className="text-xs text-gray-500">
                              ID: {detection.tracking_id}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-6">
                          <div className="text-right">
                            <p className="text-xs text-gray-400">Confidence</p>
                            <p className="text-sm font-medium text-white">
                              {(detection.confidence * 100).toFixed(1)}%
                            </p>
                          </div>
                          {detection.speed && (
                            <div className="text-right">
                              <p className="text-xs text-gray-400">Speed</p>
                              <p className="text-sm font-medium text-white">
                                {detection.speed.toFixed(1)} km/h
                              </p>
                            </div>
                          )}
                          {detection.direction && (
                            <div className="text-right">
                              <p className="text-xs text-gray-400">Direction</p>
                              <p className="text-sm font-medium text-white capitalize">
                                {detection.direction}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-96 bg-gray-900 border border-gray-800 rounded-xl">
                <div className="text-center">
                  <Activity className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">Select a camera to view detections</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
