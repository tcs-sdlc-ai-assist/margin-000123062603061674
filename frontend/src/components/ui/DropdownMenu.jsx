import React from 'react';
import PropTypes from 'prop-types';
import * as DropdownPrimitive from '@radix-ui/react-dropdown-menu';
import clsx from 'clsx';

function DropdownMenu({ children }) {
  return <DropdownPrimitive.Root>{children}</DropdownPrimitive.Root>;
}

DropdownMenu.propTypes = {
  children: PropTypes.node.isRequired,
};

function DropdownMenuTrigger({ children, className }) {
  return (
    <DropdownPrimitive.Trigger asChild>
      <button
        className={clsx(
          'inline-flex items-center justify-center rounded-md min-w-[44px] min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          className
        )}
      >
        {children}
      </button>
    </DropdownPrimitive.Trigger>
  );
}

DropdownMenuTrigger.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

function DropdownMenuContent({ children, align = 'end', sideOffset = 6, className }) {
  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        className={clsx(
          'z-50 min-w-[180px] rounded-xl bg-surface border border-border p-1 shadow-lg',
          'motion-safe:animate-[scaleIn_150ms_ease-out]',
          'data-[state=closed]:motion-safe:animate-[scaleOut_100ms_ease-in]',
          className
        )}
      >
        {children}
      </DropdownPrimitive.Content>
    </DropdownPrimitive.Portal>
  );
}

DropdownMenuContent.propTypes = {
  children: PropTypes.node.isRequired,
  align: PropTypes.oneOf(['start', 'center', 'end']),
  sideOffset: PropTypes.number,
  className: PropTypes.string,
};

function DropdownMenuItem({ children, onSelect, disabled = false, className }) {
  return (
    <DropdownPrimitive.Item
      onSelect={onSelect}
      disabled={disabled}
      className={clsx(
        'flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground cursor-pointer min-h-[44px]',
        'hover:bg-surface-raised focus:bg-surface-raised focus:outline-none',
        'data-[disabled]:opacity-50 data-[disabled]:pointer-events-none',
        'motion-safe:transition-colors motion-safe:duration-fast',
        className
      )}
    >
      {children}
    </DropdownPrimitive.Item>
  );
}

DropdownMenuItem.propTypes = {
  children: PropTypes.node.isRequired,
  onSelect: PropTypes.func,
  disabled: PropTypes.bool,
  className: PropTypes.string,
};

function DropdownMenuSeparator({ className }) {
  return (
    <DropdownPrimitive.Separator
      className={clsx('h-px my-1 bg-border', className)}
    />
  );
}

DropdownMenuSeparator.propTypes = {
  className: PropTypes.string,
};

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
};
export default DropdownMenu;
