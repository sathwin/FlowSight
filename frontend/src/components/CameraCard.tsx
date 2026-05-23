import React from 'react';
import { Camera as CameraType } from '../types';
import { MapPin, Activity } from 'lucide-react';
import { formatTimestamp } from '../utils/format';
import clsx from 'clsx';

interface CameraCardProps {
  camera: CameraType;
  selected?: boolean;
  onClick?: () => void;
}

export const CameraCard: React.FC<CameraCardProps> = ({
  camera,
  selected,
  onClick,
}) => {
  const isOnline = camera.status === 'online';

  return (
    <div
      className={clsx(
        'card-command-center p-4 cursor-pointer transition-all group animate-slide-in',
        selected && 'ring-2 glow-cyan'
      )}
      style={{
        borderColor: selected ? 'var(--accent-cyan)' : 'var(--border-primary)',
        animationDelay: `${Math.random() * 0.2}s`,
      }}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-mono font-bold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>
            {camera.name}
          </h3>
          <div className="flex items-center text-xs font-mono mb-2" style={{ color: 'var(--text-muted)' }}>
            <MapPin className="w-3 h-3 mr-1" />
            <span>{camera.location}</span>
          </div>
        </div>
        <div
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
        </div>
      </div>

      {/* Thumbnail placeholder with grid */}
      <div
        className="relative w-full h-32 rounded-md mb-3 flex items-center justify-center grid-pattern overflow-hidden"
        style={{
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--border-accent)',
        }}
      >
        <Activity
          className={clsx('w-12 h-12', isOnline && 'animate-pulse-glow')}
          style={{ color: isOnline ? 'var(--accent-cyan)' : 'var(--text-muted)', strokeWidth: 2 }}
        />
        {selected && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, transparent, rgba(0, 212, 255, 0.1))',
              border: '2px solid var(--accent-cyan)',
              borderRadius: '6px',
            }}
          />
        )}
      </div>

      <div className="flex items-center justify-between text-xs font-mono mb-2" style={{ color: 'var(--text-secondary)' }}>
        <span>{camera.resolution}</span>
        <span
          style={{
            color: 'var(--accent-cyan)',
            fontWeight: 'bold',
          }}
        >
          {camera.fps} FPS
        </span>
      </div>

      {camera.last_seen && (
        <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
          LAST: {formatTimestamp(camera.last_seen)}
        </p>
      )}
    </div>
  );
};
