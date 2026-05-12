import React, { useRef, useEffect } from 'react';
import { DetectionResult } from '../types';
import { getVehicleTypeColor } from '../utils/format';

interface DetectionVisualizerProps {
  detectionResult: DetectionResult;
}

export const DetectionVisualizer: React.FC<DetectionVisualizerProps> = ({
  detectionResult,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !detectionResult) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = detectionResult.frame_width;
    canvas.height = detectionResult.frame_height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw placeholder background
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;
    const gridSize = 50;
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw detections
    detectionResult.detections.forEach((detection) => {
      const { x, y, width, height } = detection.bounding_box;
      const color = getVehicleTypeColor(detection.class_name);

      // Draw bounding box
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, width, height);

      // Draw filled rectangle for label background
      const label = `${detection.class_name} ${(detection.confidence * 100).toFixed(0)}%`;
      ctx.font = '14px sans-serif';
      const textMetrics = ctx.measureText(label);
      const labelWidth = textMetrics.width + 8;
      const labelHeight = 20;

      ctx.fillStyle = color;
      ctx.fillRect(x, y - labelHeight, labelWidth, labelHeight);

      // Draw label text
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, x + 4, y - 5);

      // Draw speed if available
      if (detection.speed !== undefined && detection.speed !== null) {
        const speedLabel = `${detection.speed.toFixed(1)} km/h`;
        ctx.fillStyle = color;
        ctx.fillRect(x, y + height, 80, 20);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(speedLabel, x + 4, y + height + 15);
      }
    });
  }, [detectionResult]);

  return (
    <div className="relative w-full bg-gray-900 rounded-lg overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-auto"
        style={{ maxHeight: '600px' }}
      />
      <div className="absolute top-4 left-4 bg-black bg-opacity-70 text-white px-3 py-2 rounded-md text-sm">
        <div>Frame: #{detectionResult.frame_id}</div>
        <div>Vehicles: {detectionResult.vehicle_count}</div>
        <div>FPS: {detectionResult.fps.toFixed(1)}</div>
      </div>
    </div>
  );
};
