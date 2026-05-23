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
              className="relative w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))',
                boxShadow: 'var(--glow-cyan)',
              }}
            >
              <Zap className="w-5 h-5" style={{ color: 'var(--bg-primary)' }} />
              <div className="absolute inset-0 animate-pulse-glow" style={{ opacity: 0.3 }} />
            </div>
            <span className="font-display text-xl" style={{ color: 'var(--text-primary)' }}>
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
                  'flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200',
                  'text-sm font-medium relative overflow-hidden group',
                  isActive && 'active-nav-link'
                )
              }
              style={({ isActive }) => ({
                color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                background: isActive ? 'rgba(0, 212, 255, 0.1)' : 'transparent',
                border: `1px solid ${isActive ? 'var(--accent-cyan)' : 'transparent'}`,
              })}
              onClick={() => {
                if (window.innerWidth < 1024) {
                  onToggle();
                }
              }}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div
                      className="absolute left-0 top-0 bottom-0 w-1"
                      style={{
                        background: 'var(--accent-cyan)',
                        boxShadow: '0 0 10px var(--accent-cyan)',
                      }}
                    />
                  )}
                  <item.icon
                    className="w-5 h-5 transition-transform group-hover:scale-110"
                    style={{
                      color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                    }}
                  />
                  <span className="transition-all">{item.name}</span>
                  {isActive && (
                    <div className="ml-auto">
                      <div
                        className="status-dot"
                        style={{ background: 'var(--accent-cyan)' }}
                      />
                    </div>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div
          className="p-4"
          style={{ borderTop: '1px solid var(--border-primary)' }}
        >
          <div className="card-command-center p-4">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0 relative">
                <div
                  className="w-2 h-2 rounded-full status-dot"
                  style={{ background: 'var(--accent-success)' }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium font-mono" style={{ color: 'var(--text-primary)' }}>
                  SYSTEM ONLINE
                </p>
                <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                  v1.0.0 • Production
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile menu button */}
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-40 lg:hidden p-2 rounded-lg glow-cyan"
        style={{
          background: 'var(--bg-secondary)',
          color: 'var(--accent-cyan)',
          border: '1px solid var(--accent-cyan)',
        }}
      >
        <Menu className="w-6 h-6" />
      </button>
    </>
  );
};
