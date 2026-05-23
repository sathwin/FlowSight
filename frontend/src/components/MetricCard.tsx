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
  const [isAnimating, setIsAnimating] = useState(false);
  const prevValueRef = useRef<string | number>(value);

  const colorConfig = {
    cyan: {
      bg: 'rgba(0, 212, 255, 0.1)',
      border: 'var(--accent-cyan)',
      icon: 'var(--accent-cyan)',
      glow: 'var(--glow-cyan)',
    },
    blue: {
      bg: 'rgba(0, 145, 255, 0.1)',
      border: 'var(--accent-blue)',
      icon: 'var(--accent-blue)',
      glow: 'var(--glow-blue)',
    },
    green: {
      bg: 'rgba(0, 255, 136, 0.1)',
      border: 'var(--accent-success)',
      icon: 'var(--accent-success)',
      glow: 'var(--glow-success)',
    },
    yellow: {
      bg: 'rgba(255, 170, 0, 0.1)',
      border: 'var(--accent-warning)',
      icon: 'var(--accent-warning)',
      glow: '0 0 20px rgba(255, 170, 0, 0.3)',
    },
    red: {
      bg: 'rgba(255, 68, 68, 0.1)',
      border: 'var(--accent-danger)',
      icon: 'var(--accent-danger)',
      glow: '0 0 20px rgba(255, 68, 68, 0.3)',
    },
    purple: {
      bg: 'rgba(147, 51, 234, 0.1)',
      border: '#9333ea',
      icon: '#9333ea',
      glow: '0 0 20px rgba(147, 51, 234, 0.3)',
    },
  };

  const config = colorConfig[color];

  // Animate number changes
  useEffect(() => {
    if (typeof value === 'number' && typeof prevValueRef.current === 'number') {
      setIsAnimating(true);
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
        } else {
          setIsAnimating(false);
        }
      };

      requestAnimationFrame(animate);
    } else {
      setDisplayValue(value);
    }

    prevValueRef.current = value;
  }, [value]);

  return (
    <div
      className="card-command-center p-6 group animate-slide-in"
      style={{
        animationDelay: `${Math.random() * 0.2}s`,
      }}
    >
      {/* Animated top border */}
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity"
        style={{
          background: `linear-gradient(90deg, transparent, ${config.border}, transparent)`,
        }}
      />

      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Title */}
          <p
            className="text-xs font-mono font-medium uppercase tracking-wider mb-3"
            style={{ color: 'var(--text-muted)' }}
          >
            {title}
          </p>

          {/* Value */}
          <p
            className={`text-4xl font-display mb-2 data-value transition-all ${
              isAnimating ? 'scale-105' : 'scale-100'
            }`}
            style={{
              color: 'var(--text-primary)',
              textShadow: isAnimating ? `0 0 20px ${config.border}` : 'none',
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
              className="flex items-center space-x-1 mt-2 text-xs font-mono"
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
        <div className="relative">
          <div
            className="p-3 rounded-lg transition-all group-hover:scale-110"
            style={{
              background: config.bg,
              border: `1px solid ${config.border}`,
            }}
          >
            <Icon
              className="w-6 h-6"
              style={{ color: config.icon, strokeWidth: 2.5 }}
            />
          </div>

          {/* Animated pulse ring */}
          <div
            className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 animate-pulse-glow pointer-events-none"
            style={{
              border: `2px solid ${config.border}`,
              boxShadow: config.glow,
            }}
          />
        </div>
      </div>

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none grid-pattern"
        style={{ borderRadius: '8px' }}
      />
    </div>
  );
};
