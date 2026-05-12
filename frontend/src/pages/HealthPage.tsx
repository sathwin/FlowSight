import React, { useState, useEffect } from 'react';
import { HealthStatus, ServiceHealth as ServiceHealthType } from '../types';
import { getHealth } from '../services/api';
import { Activity, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import clsx from 'clsx';

const ServiceHealth: React.FC<{ service: ServiceHealthType }> = ({ service }) => {
  const isHealthy = service.status === 'healthy';

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div
            className={clsx(
              'p-2 rounded-full',
              isHealthy ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
            )}
          >
            {isHealthy ? (
              <CheckCircle className="w-6 h-6" />
            ) : (
              <AlertCircle className="w-6 h-6" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 capitalize">
              {service.name}
            </h3>
            <span
              className={clsx(
                'text-sm font-medium',
                isHealthy ? 'text-green-600' : 'text-red-600'
              )}
            >
              {service.status.toUpperCase()}
            </span>
          </div>
        </div>

        {service.latency_ms !== undefined && (
          <div className="text-right">
            <div className="flex items-center justify-end text-sm text-gray-600">
              <Clock className="w-4 h-4 mr-1" />
              <span>{service.latency_ms.toFixed(2)}ms</span>
            </div>
          </div>
        )}
      </div>

      {service.message && (
        <p className="text-sm text-gray-600 mb-2">{service.message}</p>
      )}

      <p className="text-xs text-gray-500">
        Last check: {new Date(service.last_check).toLocaleString()}
      </p>
    </div>
  );
};

export const HealthPage: React.FC = () => {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadHealth = async () => {
      try {
        const data = await getHealth();
        setHealth(data);
        setError(null);
      } catch (err) {
        setError('Failed to load health status');
        console.error('Failed to load health:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHealth();
    const interval = setInterval(loadHealth, 10000); // Refresh every 10 seconds

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Activity className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading health status...</p>
        </div>
      </div>
    );
  }

  if (error || !health) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <p className="text-gray-600">{error || 'Failed to load health status'}</p>
        </div>
      </div>
    );
  }

  const isHealthy = health.status === 'healthy';
  const uptimeHours = (health.uptime_seconds / 3600).toFixed(2);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">System Health</h1>
          <p className="text-sm text-gray-600">Monitor system status and services</p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overall Status */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div
                className={clsx(
                  'p-4 rounded-full',
                  isHealthy ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                )}
              >
                {isHealthy ? (
                  <CheckCircle className="w-8 h-8" />
                ) : (
                  <AlertCircle className="w-8 h-8" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  System {health.status.toUpperCase()}
                </h2>
                <p className="text-sm text-gray-600">
                  Version {health.version} • Uptime: {uptimeHours}h
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-sm text-gray-600">Last Updated</p>
              <p className="text-lg font-semibold text-gray-900">
                {new Date(health.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>

        {/* Services */}
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.values(health.services).map((service) => (
            <ServiceHealth key={service.name} service={service} />
          ))}
        </div>

        {/* System Information */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            System Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <p className="text-lg font-semibold text-gray-900 capitalize">
                {health.status}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Version</p>
              <p className="text-lg font-semibold text-gray-900">{health.version}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Uptime</p>
              <p className="text-lg font-semibold text-gray-900">
                {uptimeHours} hours
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
