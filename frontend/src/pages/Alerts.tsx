import React, { useState, useEffect } from 'react';
import { Event } from '../types';
import { getEvents } from '../services/api';
import { AlertTriangle, AlertCircle, Info, Clock } from 'lucide-react';
import { formatTimestamp, getSeverityColor } from '../utils/format';
import clsx from 'clsx';

const getSeverityIcon = (severity: string) => {
  switch (severity) {
    case 'critical':
    case 'error':
      return AlertCircle;
    case 'warning':
      return AlertTriangle;
    default:
      return Info;
  }
};

export const Alerts: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const data = await getEvents(100);
        setEvents(data);
      } catch (error) {
        console.error('Failed to load events:', error);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
    const interval = setInterval(loadEvents, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredEvents = events.filter((event) => {
    if (filter === 'all') return true;
    if (filter === 'alerts') {
      return event.severity === 'warning' || event.severity === 'error' || event.severity === 'critical';
    }
    return event.severity === filter;
  });

  const stats = {
    total: events.length,
    critical: events.filter(e => e.severity === 'critical').length,
    warning: events.filter(e => e.severity === 'warning').length,
    info: events.filter(e => e.severity === 'info').length,
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800">
        <div className="px-6 py-6">
          <h1 className="text-3xl font-bold text-white">Alerts & Events</h1>
          <p className="text-gray-400 mt-1">Monitor system alerts and event stream</p>
        </div>
      </header>

      <div className="px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <p className="text-sm font-medium text-gray-400 mb-2">Total Events</p>
            <p className="text-3xl font-bold text-white">{stats.total}</p>
          </div>
          <div className="bg-gray-900 border border-red-800 rounded-xl p-6">
            <p className="text-sm font-medium text-gray-400 mb-2">Critical</p>
            <p className="text-3xl font-bold text-red-400">{stats.critical}</p>
          </div>
          <div className="bg-gray-900 border border-yellow-800 rounded-xl p-6">
            <p className="text-sm font-medium text-gray-400 mb-2">Warnings</p>
            <p className="text-3xl font-bold text-yellow-400">{stats.warning}</p>
          </div>
          <div className="bg-gray-900 border border-blue-800 rounded-xl p-6">
            <p className="text-sm font-medium text-gray-400 mb-2">Info</p>
            <p className="text-3xl font-bold text-blue-400">{stats.info}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-400">Filter:</span>
            {['all', 'alerts', 'critical', 'warning', 'info'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={clsx(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                  filter === f
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                )}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Events List */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Recent Events ({filteredEvents.length})
          </h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-400">Loading events...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-12">
              <Info className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No events found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEvents.map((event) => {
                const Icon = getSeverityIcon(event.severity);

                return (
                  <div
                    key={event.id}
                    className="p-4 bg-gray-800 border border-gray-700 rounded-lg hover:border-gray-600 transition-colors"
                  >
                    <div className="flex items-start space-x-4">
                      <div
                        className={clsx(
                          'p-2 rounded-lg flex-shrink-0',
                          getSeverityColor(event.severity)
                        )}
                      >
                        <Icon className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-sm font-semibold text-white">
                              {event.event_type.replace(/_/g, ' ').toUpperCase()}
                            </h3>
                            <span
                              className={clsx(
                                'px-2 py-1 rounded-full text-xs font-medium',
                                getSeverityColor(event.severity)
                              )}
                            >
                              {event.severity}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-xs text-gray-500">
                            <Clock className="w-4 h-4" />
                            <span>{formatTimestamp(event.timestamp)}</span>
                          </div>
                        </div>

                        <p className="text-sm text-gray-300 mb-2">{event.message}</p>

                        {event.camera_id && (
                          <p className="text-xs text-gray-500 mb-2">
                            Camera: {event.camera_id}
                          </p>
                        )}

                        {Object.keys(event.metadata).length > 0 && (
                          <div className="mt-3 p-3 bg-gray-900 rounded-lg">
                            <p className="text-xs font-medium text-gray-400 mb-2">
                              Metadata:
                            </p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              {Object.entries(event.metadata).map(([key, value]) => (
                                <div key={key}>
                                  <p className="text-xs text-gray-500">{key}</p>
                                  <p className="text-sm font-medium text-white">
                                    {typeof value === 'number'
                                      ? value.toFixed(2)
                                      : String(value)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
