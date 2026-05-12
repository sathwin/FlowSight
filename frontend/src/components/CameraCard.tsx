import React from 'react';
import { Camera as CameraType } from '../types';
import { MapPin, Activity } from 'lucide-react';
import { getStatusColor, formatTimestamp } from '../utils/format';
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
  return (
    <div
      className={clsx(
        'bg-white rounded-lg shadow-md p-4 cursor-pointer transition-all hover:shadow-lg',
        selected && 'ring-2 ring-blue-500'
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">{camera.name}</h3>
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <MapPin className="w-4 h-4 mr-1" />
            <span>{camera.location}</span>
          </div>
        </div>
        <span
          className={clsx(
            'px-2 py-1 rounded-full text-xs font-medium',
            getStatusColor(camera.status)
          )}
        >
          {camera.status}
        </span>
      </div>

      {/* Thumbnail placeholder */}
      <div className="w-full h-32 bg-gray-200 rounded-md mb-3 flex items-center justify-center">
        <Activity className="w-12 h-12 text-gray-400" />
      </div>

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{camera.resolution}</span>
        <span>{camera.fps} FPS</span>
      </div>

      {camera.last_seen && (
        <p className="text-xs text-gray-500 mt-2">
          Last seen: {formatTimestamp(camera.last_seen)}
        </p>
      )}
    </div>
  );
};
