import React from 'react';
import PropTypes from 'prop-types';
import { BookOpen, Search, BarChart3, Target, Settings, Upload, X } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { label: 'Library', icon: BookOpen, path: '/library' },
  { label: 'Search', icon: Search, path: '/search' },
  { label: 'Stats', icon: BarChart3, path: '/stats' },
  { label: 'Goals', icon: Target, path: '/goals' },
  { label: 'Settings', icon: Settings, path: '/settings' },
  { label: 'Import', icon: Upload, path: '/import' },
];

function Sidebar({ isOpen, onClose, currentPath = '/library' }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-night/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={clsx(
          'fixed top-0 left-0 z-50 h-full w-60 bg-surface border-r border-border flex flex-col',
          'motion-safe:transition-transform motion-safe:duration-normal',
          'lg:translate-x-0 lg:top-16 lg:h-[calc(100vh-64px)] lg:z-20',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Mobile close button */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-border lg:hidden">
          <span className="font-display text-lg font-bold text-lamp">Margin</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-md p-2 text-foreground-muted hover:text-foreground min-w-[44px] min-h-[44px]"
            aria-label="Close sidebar"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto custom-scrollbar py-4 px-3" aria-label="Main navigation">
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;
              return (
                <li key={item.path}>
                  <a
                    href={item.path}
                    className={clsx(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium min-h-[44px] no-underline',
                      'motion-safe:transition-colors motion-safe:duration-fast',
                      isActive
                        ? 'bg-lamp/10 text-lamp'
                        : 'text-foreground-muted hover:text-foreground hover:bg-surface-raised'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon size={20} aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  currentPath: PropTypes.string,
};

export default Sidebar;
