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
        'card p-4 cursor-pointer transition-all hover:shadow-xl',
        selected && 'ring-2 ring-white ring-opacity-30 shadow-lg'
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>
            {camera.name}
          </h3>
          <div className="flex items-center text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
            <MapPin className="w-3 h-3 mr-1" />
            <span>{camera.location}</span>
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

      {/* Thumbnail placeholder */}
      <div
        className="relative w-full h-32 rounded-lg mb-3 flex items-center justify-center overflow-hidden"
        style={{
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--border-primary)',
          boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)',
        }}
      >
        <Activity
          className="w-12 h-12 opacity-40"
          style={{ color: 'var(--text-muted)' }}
        />
      </div>

      <div className="flex items-center justify-between text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>
        <span>{camera.resolution}</span>
        <span className="font-medium">
          {camera.fps} FPS
        </span>
      </div>

      {camera.last_seen && (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Last seen {formatTimestamp(camera.last_seen)}
        </p>
      )}
    </div>
  );
};
