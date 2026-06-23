import React from 'react';
import PropTypes from 'prop-types';
import { Menu, Sun, Moon } from 'lucide-react';
import clsx from 'clsx';

function Header({ onToggleSidebar, isDark = true, onToggleTheme }) {
  return (
    <header
      className={clsx(
        'sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-6',
        'bg-night/80 backdrop-blur-md border-b border-border'
      )}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden inline-flex items-center justify-center rounded-md p-2 text-foreground-muted hover:text-foreground hover:bg-surface-raised min-w-[44px] min-h-[44px] motion-safe:transition-colors"
          aria-label="Toggle sidebar"
        >
          <Menu size={24} aria-hidden="true" />
        </button>
        <span className="font-display text-xl font-bold text-lamp tracking-tight select-none">
          Margin
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center justify-center rounded-md p-2 text-foreground-muted hover:text-foreground hover:bg-surface-raised min-w-[44px] min-h-[44px] motion-safe:transition-colors"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <Sun size={20} aria-hidden="true" />
          ) : (
            <Moon size={20} aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}

Header.propTypes = {
  onToggleSidebar: PropTypes.func.isRequired,
  isDark: PropTypes.bool,
  onToggleTheme: PropTypes.func.isRequired,
};

export default Header;
