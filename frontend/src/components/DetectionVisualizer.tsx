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

    // Draw background with gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0a0e27');
    gradient.addColorStop(1, '#131729');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid with cyan accent
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.08)';
    ctx.lineWidth = 1;
    const gridSize = 40;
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

    // Draw corner markers
    const markerSize = 20;
    const corners = [
      [0, 0],
      [canvas.width - markerSize, 0],
      [0, canvas.height - markerSize],
      [canvas.width - markerSize, canvas.height - markerSize],
    ];
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 2;
    corners.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.moveTo(x, y + markerSize);
      ctx.lineTo(x, y);
      ctx.lineTo(x + markerSize, y);
      ctx.stroke();
    });

    // Draw detections with enhanced styling
    detectionResult.detections.forEach((detection, index) => {
      const { x, y, width, height } = detection.bounding_box;
      const color = getVehicleTypeColor(detection.class_name);

      // Draw glow effect
      ctx.shadowBlur = 15;
      ctx.shadowColor = color;

      // Draw bounding box with rounded corners
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, width, height);

      // Draw corner accents
      const cornerLen = 12;
      ctx.lineWidth = 3;
      // Top-left
      ctx.beginPath();
      ctx.moveTo(x, y + cornerLen);
      ctx.lineTo(x, y);
      ctx.lineTo(x + cornerLen, y);
      ctx.stroke();
      // Top-right
      ctx.beginPath();
      ctx.moveTo(x + width - cornerLen, y);
      ctx.lineTo(x + width, y);
      ctx.lineTo(x + width, y + cornerLen);
      ctx.stroke();
      // Bottom-left
      ctx.beginPath();
      ctx.moveTo(x, y + height - cornerLen);
      ctx.lineTo(x, y + height);
      ctx.lineTo(x + cornerLen, y + height);
      ctx.stroke();
      // Bottom-right
      ctx.beginPath();
      ctx.moveTo(x + width - cornerLen, y + height);
      ctx.lineTo(x + width, y + height);
      ctx.lineTo(x + width, y + height - cornerLen);
      ctx.stroke();

      ctx.shadowBlur = 0;

      // Draw label with better styling
      const label = `${detection.class_name.toUpperCase()}`;
      const confidence = `${(detection.confidence * 100).toFixed(0)}%`;
      ctx.font = 'bold 12px "JetBrains Mono", monospace';

      const labelWidth = Math.max(ctx.measureText(label).width, ctx.measureText(confidence).width) + 16;
      const labelHeight = 40;

      // Draw label background
      const bgGradient = ctx.createLinearGradient(x, y - labelHeight, x, y);
      bgGradient.addColorStop(0, color);
      bgGradient.addColorStop(1, 'rgba(0, 0, 0, 0.9)');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(x, y - labelHeight, labelWidth, labelHeight);

      // Draw label border
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y - labelHeight, labelWidth, labelHeight);

      // Draw label text
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + 8, y - labelHeight + 16);
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#00d4ff';
      ctx.fillText(confidence, x + 8, y - labelHeight + 32);

      // Draw speed if available
      if (detection.speed !== undefined && detection.speed !== null) {
        const speedLabel = `${detection.speed.toFixed(1)} km/h`;
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        const speedWidth = ctx.measureText(speedLabel).width + 12;

        ctx.fillStyle = 'rgba(0, 212, 255, 0.9)';
        ctx.fillRect(x, y + height + 2, speedWidth, 20);
        ctx.strokeStyle = '#00d4ff';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y + height + 2, speedWidth, 20);

        ctx.fillStyle = '#0a0e27';
        ctx.fillText(speedLabel, x + 6, y + height + 16);
      }

      // Draw ID tag
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(0, 212, 255, 0.7)';
      ctx.fillText(`#${index + 1}`, x + width - 25, y + 15);
    });

    ctx.textAlign = 'left';
  }, [detectionResult]);

  return (
    <div className="relative w-full card-command-center scanline-effect overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-auto"
        style={{ maxHeight: '600px', display: 'block' }}
      />

      {/* HUD Overlay */}
      <div
        className="absolute top-0 left-0 right-0 p-4 backdrop-blur-glass"
        style={{
          background: 'linear-gradient(180deg, rgba(19, 23, 41, 0.95) 0%, transparent 100%)',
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
              <span className="text-xs font-mono font-medium" style={{ color: 'var(--text-primary)' }}>
                LIVE
              </span>
            </div>
            <div className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
              FRAME #{detectionResult.frame_id}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--text-muted)' }}>OBJECTS:</span>{' '}
              <span style={{ color: 'var(--accent-cyan)' }} className="font-bold">
                {detectionResult.vehicle_count}
              </span>
            </div>
            <div className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--text-muted)' }}>FPS:</span>{' '}
              <span style={{ color: 'var(--accent-success)' }} className="font-bold">
                {detectionResult.fps.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom timestamp */}
      <div
        className="absolute bottom-0 left-0 right-0 p-3 backdrop-blur-glass"
        style={{
          background: 'linear-gradient(0deg, rgba(19, 23, 41, 0.95) 0%, transparent 100%)',
          borderTop: '1px solid var(--border-primary)',
        }}
      >
        <div className="flex items-center justify-between text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
          <div>DETECTION ENGINE: YOLOv8</div>
          <div>{new Date().toLocaleTimeString()}</div>
        </div>
      </div>
    </div>
  );
};
