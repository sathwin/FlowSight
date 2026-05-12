import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TrafficTimeSeries } from '../types';
import { format } from 'date-fns';

interface TrafficChartProps {
  timeSeries: TrafficTimeSeries;
  type?: 'line' | 'bar';
  color?: string;
}

export const TrafficChart: React.FC<TrafficChartProps> = ({
  timeSeries,
  type = 'line',
  color = '#3b82f6',
}) => {
  const data = timeSeries.data_points.map((point) => ({
    timestamp: format(new Date(point.timestamp), 'HH:mm'),
    value: point.value,
  }));

  const ChartComponent = type === 'line' ? LineChart : BarChart;
  const DataComponent = type === 'line' ? Line : Bar;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {timeSeries.metric.replace(/_/g, ' ').toUpperCase()}
      </h3>

      <ResponsiveContainer width="100%" height={300}>
        <ChartComponent data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="timestamp"
            tick={{ fontSize: 12 }}
            stroke="#6b7280"
          />
          <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '0.375rem',
            }}
          />
          <Legend />
          <DataComponent
            type="monotone"
            dataKey="value"
            stroke={color}
            fill={color}
            strokeWidth={2}
            name={timeSeries.metric.replace(/_/g, ' ')}
          />
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
};
