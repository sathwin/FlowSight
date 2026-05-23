import React, { useEffect, useState, useRef } from 'react';
import { Event } from '../types';
import { subscribeToEvents } from '../services/api';
import { formatTimestamp } from '../utils/format';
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

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'var(--accent-danger)';
      case 'warning':
        return 'var(--accent-warning)';
      default:
        return 'var(--text-secondary)';
    }
  };

  return (
    <div className="card p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
          Events
        </h3>
        <div className="flex items-center space-x-2">
          <div
            className={clsx('status-dot', !isConnected && 'opacity-50')}
            style={{ background: isConnected ? 'var(--accent-success)' : 'var(--accent-danger)' }}
          />
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {isConnected ? 'Streaming' : 'Offline'}
          </span>
        </div>
      </div>

      <div
        ref={eventListRef}
        className="flex-1 overflow-y-auto space-y-2 max-h-96"
      >
        {events.length === 0 && (
          <div className="text-center py-8 text-xs" style={{ color: 'var(--text-muted)' }}>
            Waiting for events...
          </div>
        )}

        {events.map((event) => {
          const Icon = getEventIcon(event.event_type);
          const severityColor = getSeverityColor(event.severity);

          return (
            <div
              key={event.id}
              className="p-3 rounded-lg transition-all hover:shadow-md"
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <div className="flex items-start space-x-3">
                <div
                  className="p-2 rounded flex-shrink-0"
                  style={{
                    background: 'var(--bg-primary)',
                  }}
                >
                  <Icon className="w-4 h-4" style={{ color: severityColor }} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium capitalize" style={{ color: 'var(--text-primary)' }}>
                      {event.event_type.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {formatTimestamp(event.timestamp)}
                    </span>
                  </div>

                  <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
                    {event.message}
                  </p>

                  {event.camera_id && (
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      Camera: {event.camera_id}
                    </span>
                  )}

                  {Object.keys(event.metadata).length > 0 && (
                    <div className="mt-2 text-xs space-y-1" style={{ color: 'var(--text-muted)' }}>
                      {Object.entries(event.metadata).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between">
                          <span className="capitalize">{key}:</span>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {typeof value === 'number' ? value.toFixed(2) : String(value)}
                          </span>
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
