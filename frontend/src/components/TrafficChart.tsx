import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { TrafficTimeSeries } from '../types';
import { format } from 'date-fns';

interface TrafficChartProps {
  timeSeries: TrafficTimeSeries;
  type?: 'line' | 'bar';
  color?: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="backdrop-blur-glass p-3 rounded-lg border"
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--accent-cyan)',
          boxShadow: 'var(--glow-cyan)',
        }}
      >
        <p className="text-xs font-mono mb-1" style={{ color: 'var(--text-muted)' }}>
          {label}
        </p>
        <p className="text-sm font-mono font-bold" style={{ color: payload[0].color }}>
          {payload[0].value.toFixed(2)}
        </p>
      </div>
    );
  }
  return null;
};

export const TrafficChart: React.FC<TrafficChartProps> = ({
  timeSeries,
  type = 'line',
  color = '#00d4ff',
}) => {
  const data = timeSeries.data_points.map((point) => ({
    timestamp: format(new Date(point.timestamp), 'HH:mm'),
    value: point.value,
  }));

  const ChartComponent = type === 'line' ? AreaChart : BarChart;

  return (
    <div className="card-command-center p-6 animate-slide-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3
          className="text-sm font-mono font-bold uppercase tracking-wider"
          style={{ color: 'var(--text-primary)' }}
        >
          {timeSeries.metric.replace(/_/g, ' ')}
        </h3>
        <div
          className="px-2 py-1 rounded text-xs font-mono"
          style={{
            background: 'rgba(0, 212, 255, 0.1)',
            color: 'var(--accent-cyan)',
            border: '1px solid var(--accent-cyan)',
          }}
        >
          REALTIME
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={280}>
        <ChartComponent data={data}>
          <defs>
            <linearGradient id={`gradient-${timeSeries.metric}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(0, 212, 255, 0.1)"
            vertical={false}
          />
          <XAxis
            dataKey="timestamp"
            tick={{
              fontSize: 11,
              fontFamily: 'JetBrains Mono, monospace',
              fill: 'var(--text-muted)',
            }}
            stroke="var(--border-primary)"
            tickLine={false}
          />
          <YAxis
            tick={{
              fontSize: 11,
              fontFamily: 'JetBrains Mono, monospace',
              fill: 'var(--text-muted)',
            }}
            stroke="var(--border-primary)"
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={false} />
          {type === 'line' ? (
            <>
              <Area
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                fill={`url(#gradient-${timeSeries.metric})`}
                name={timeSeries.metric.replace(/_/g, ' ')}
                animationDuration={1000}
                animationEasing="ease-out"
              />
            </>
          ) : (
            <Bar
              dataKey="value"
              fill={color}
              radius={[4, 4, 0, 0]}
              opacity={0.8}
              name={timeSeries.metric.replace(/_/g, ' ')}
              animationDuration={1000}
              animationEasing="ease-out"
            />
          )}
        </ChartComponent>
      </ResponsiveContainer>

      {/* Stats footer */}
      <div className="mt-4 pt-4 border-t flex items-center justify-between text-xs font-mono" style={{ borderColor: 'var(--border-primary)' }}>
        <div style={{ color: 'var(--text-muted)' }}>
          AVG:{' '}
          <span style={{ color: 'var(--text-primary)' }} className="font-bold">
            {(data.reduce((acc, d) => acc + d.value, 0) / data.length).toFixed(2)}
          </span>
        </div>
        <div style={{ color: 'var(--text-muted)' }}>
          MAX:{' '}
          <span style={{ color: color }} className="font-bold">
            {Math.max(...data.map((d) => d.value)).toFixed(2)}
          </span>
        </div>
        <div style={{ color: 'var(--text-muted)' }}>
          MIN:{' '}
          <span style={{ color: 'var(--text-secondary)' }} className="font-bold">
            {Math.min(...data.map((d) => d.value)).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};
