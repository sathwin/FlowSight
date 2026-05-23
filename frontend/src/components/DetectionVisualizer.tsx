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

    // Draw simple dark background
    ctx.fillStyle = '#171717';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw detections with clean styling
    detectionResult.detections.forEach((detection, index) => {
      const { x, y, width, height } = detection.bounding_box;
      const color = getVehicleTypeColor(detection.class_name);

      // Draw simple bounding box
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, width, height);

      // Draw label with clean styling
      const label = detection.class_name;
      const confidence = `${(detection.confidence * 100).toFixed(0)}%`;
      ctx.font = '12px sans-serif';

      const labelWidth = Math.max(ctx.measureText(label).width, ctx.measureText(confidence).width) + 16;
      const labelHeight = 38;

      // Draw simple label background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.fillRect(x, y - labelHeight, labelWidth, labelHeight);

      // Draw subtle border
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y - labelHeight, labelWidth, labelHeight);

      // Draw label text
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + 8, y - labelHeight + 16);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#a0a0a0';
      ctx.fillText(confidence, x + 8, y - labelHeight + 30);

      // Draw speed if available
      if (detection.speed !== undefined && detection.speed !== null) {
        const speedLabel = `${detection.speed.toFixed(1)} km/h`;
        ctx.font = '11px sans-serif';
        const speedWidth = ctx.measureText(speedLabel).width + 12;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(x, y + height + 2, speedWidth, 18);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y + height + 2, speedWidth, 18);

        ctx.fillStyle = '#0a0a0a';
        ctx.fillText(speedLabel, x + 6, y + height + 14);
      }

      // Draw ID tag
      ctx.font = '10px sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillText(`#${index + 1}`, x + width - 25, y + 15);
    });

    ctx.textAlign = 'left';
  }, [detectionResult]);

  return (
    <div className="relative w-full card overflow-hidden" style={{ boxShadow: 'var(--shadow-md)' }}>
      <canvas
        ref={canvasRef}
        className="w-full h-auto"
        style={{ maxHeight: '600px', display: 'block', background: '#171717' }}
      />

      {/* Top overlay */}
      <div
        className="absolute top-0 left-0 right-0 p-4"
        style={{
          background: 'linear-gradient(180deg, rgba(10, 10, 10, 0.9) 0%, transparent 100%)',
          borderBottom: '1px solid var(--border-primary)',
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div
                className="status-dot"
                style={{ background: 'var(--accent-success)' }}
              />
              <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                Live
              </span>
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Frame #{detectionResult.frame_id}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--text-muted)' }}>Objects:</span>{' '}
              <span style={{ color: 'var(--text-primary)' }} className="font-semibold">
                {detectionResult.vehicle_count}
              </span>
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--text-muted)' }}>FPS:</span>{' '}
              <span style={{ color: 'var(--text-primary)' }} className="font-semibold">
                {detectionResult.fps.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom overlay */}
      <div
        className="absolute bottom-0 left-0 right-0 p-3"
        style={{
          background: 'linear-gradient(0deg, rgba(10, 10, 10, 0.9) 0%, transparent 100%)',
          borderTop: '1px solid var(--border-primary)',
        }}
      >
        <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
          <div>Detection engine: YOLOv8</div>
          <div>{new Date().toLocaleTimeString()}</div>
        </div>
      </div>
    </div>
  );
};
