import React, { useEffect, useState, useRef } from 'react';
import { Event } from '../types';
import { subscribeToEvents } from '../services/api';
import { formatTimestamp, getSeverityColor } from '../utils/format';
import { AlertCircle, Activity, AlertTriangle, Clock } from 'lucide-react';
import clsx from 'clsx';

const getEventIcon = (eventType: string) => {
  switch (eventType) {
    case 'congestion_alert':
      return AlertTriangle;
    case 'model_latency_warning':
      return Clock;
    case 'system_error':
    case 'camera_offline':
      return AlertCircle;
    default:
      return Activity;
  }
};

export const EventStream: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const eventListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const eventSource = subscribeToEvents(
      (event) => {
        setEvents((prev) => [event, ...prev].slice(0, 100)); // Keep last 100 events
        setIsConnected(true);
      },
      (error) => {
        console.error('Event stream error:', error);
        setIsConnected(false);
      }
    );

    eventSourceRef.current = eventSource;

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-md p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Event Stream</h3>
        <div className="flex items-center">
          <div
            className={clsx(
              'w-2 h-2 rounded-full mr-2',
              isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            )}
          />
          <span className="text-sm text-gray-600">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      <div
        ref={eventListRef}
        className="flex-1 overflow-y-auto space-y-2 max-h-96"
      >
        {events.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            Waiting for events...
          </div>
        )}

        {events.map((event) => {
          const Icon = getEventIcon(event.event_type);

          return (
            <div
              key={event.id}
              className="border border-gray-200 rounded-md p-3 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start space-x-3">
                <div
                  className={clsx(
                    'p-2 rounded-full flex-shrink-0',
                    getSeverityColor(event.severity)
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {event.event_type.replace(/_/g, ' ').toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatTimestamp(event.timestamp)}
                    </span>
                  </div>

                  <p className="text-sm text-gray-700 mb-1">{event.message}</p>

                  {event.camera_id && (
                    <span className="text-xs text-gray-500">
                      Camera: {event.camera_id}
                    </span>
                  )}

                  {Object.keys(event.metadata).length > 0 && (
                    <div className="mt-2 text-xs text-gray-600">
                      {Object.entries(event.metadata).map(([key, value]) => (
                        <div key={key}>
                          <span className="font-medium">{key}:</span>{' '}
                          {typeof value === 'number'
                            ? value.toFixed(2)
                            : String(value)}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
