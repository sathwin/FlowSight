import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Video,
  Activity,
  BarChart3,
  Cpu,
  Heart,
  AlertCircle,
  Menu,
  X,
  Zap,
} from 'lucide-react';
import clsx from 'clsx';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const navigation = [
  { name: 'Overview', to: '/', icon: LayoutDashboard },
  { name: 'Cameras', to: '/cameras', icon: Video },
  { name: 'Live Detection', to: '/detection', icon: Activity },
  { name: 'Analytics', to: '/analytics', icon: BarChart3 },
  { name: 'Model Metrics', to: '/model-metrics', icon: Cpu },
  { name: 'System Health', to: '/health', icon: Heart },
  { name: 'Alerts', to: '/alerts', icon: AlertCircle },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          style={{ backgroundColor: 'rgba(10, 14, 39, 0.8)' }}
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed top-0 left-0 z-30 h-screen transition-transform duration-300 ease-in-out',
          'w-64',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        style={{
          background: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border-primary)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between h-16 px-6"
          style={{ borderBottom: '1px solid var(--border-primary)' }}
        >
          <div className="flex items-center space-x-3">
            <div
              className="w-8 h-8 rounded flex items-center justify-center"
              style={{
                background: 'var(--text-primary)',
              }}
            >
              <Zap className="w-5 h-5" style={{ color: 'var(--bg-primary)' }} />
            </div>
            <span className="font-semibold text-xl" style={{ color: 'var(--text-primary)' }}>
              FlowSight
            </span>
          </div>
          <button
            onClick={onToggle}
            className="lg:hidden transition-colors"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-cyan)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  'flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all',
                  'text-sm font-medium',
                  isActive && 'bg-white bg-opacity-5'
                )
              }
              style={({ isActive }) => ({
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
              })}
              onClick={() => {
                if (window.innerWidth < 1024) {
                  onToggle();
                }
              }}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div
          className="p-4"
          style={{ borderTop: '1px solid var(--border-primary)' }}
        >
          <div className="px-4 py-3 rounded-lg" style={{ background: 'var(--bg-tertiary)' }}>
            <div className="flex items-center space-x-3">
              <div
                className="status-dot"
                style={{ background: 'var(--accent-success)' }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                  System Online
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  v1.0.0
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile menu button */}
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-40 lg:hidden p-2 rounded-lg"
        style={{
          background: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-primary)',
        }}
      >
        <Menu className="w-6 h-6" />
      </button>
    </>
  );
};
