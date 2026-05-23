import React, { useEffect, useState, useRef } from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtitle?: string | React.ReactNode;
  trend?: {
    value: number;
    label: string;
  };
  color?: 'cyan' | 'blue' | 'green' | 'yellow' | 'red' | 'purple';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon: Icon,
  subtitle,
  trend,
  color = 'cyan',
}) => {
  const [displayValue, setDisplayValue] = useState<string | number>(0);
  const prevValueRef = useRef<string | number>(value);

  const colorConfig = {
    cyan: {
      icon: 'var(--accent-info)',
    },
    blue: {
      icon: 'var(--accent-info)',
    },
    green: {
      icon: 'var(--accent-success)',
    },
    yellow: {
      icon: 'var(--accent-warning)',
    },
    red: {
      icon: 'var(--accent-danger)',
    },
    purple: {
      icon: 'var(--accent-info)',
    },
  };

  const config = colorConfig[color];

  // Animate number changes
  useEffect(() => {
    if (typeof value === 'number' && typeof prevValueRef.current === 'number') {
      const start = prevValueRef.current;
      const end = value;
      const duration = 800;
      const startTime = Date.now();

      const animate = () => {
        const now = Date.now();
        const progress = Math.min((now - startTime) / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        const current = start + (end - start) * easeProgress;

        setDisplayValue(Math.round(current));

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    } else {
      setDisplayValue(value);
    }

    prevValueRef.current = value;
  }, [value]);

  return (
    <div className="card p-6 animate-fade-in" style={{ overflow: 'hidden' }}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Title */}
          <p
            className="text-xs font-medium mb-3 uppercase tracking-wider"
            style={{ color: 'var(--text-muted)' }}
          >
            {title}
          </p>

          {/* Value */}
          <p
            className="text-3xl font-bold mb-2 transition-all"
            style={{
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em'
            }}
          >
            {displayValue}
          </p>

          {/* Subtitle */}
          {subtitle && (
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {subtitle}
            </div>
          )}

          {/* Trend */}
          {trend && (
            <div
              className="flex items-center space-x-1 mt-2 text-xs"
              style={{
                color: trend.value >= 0 ? 'var(--accent-success)' : 'var(--accent-danger)',
              }}
            >
              <span>{trend.value >= 0 ? '↑' : '↓'}</span>
              <span>{Math.abs(trend.value)}%</span>
              <span style={{ color: 'var(--text-muted)' }}>{trend.label}</span>
            </div>
          )}
        </div>

        {/* Icon */}
        <div
          className="p-3 rounded-xl transition-all"
          style={{
            background: 'var(--bg-tertiary)',
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.3)',
          }}
        >
          <Icon
            className="w-6 h-6"
            style={{ color: config.icon, strokeWidth: 2 }}
          />
        </div>
      </div>
    </div>
  );
};
