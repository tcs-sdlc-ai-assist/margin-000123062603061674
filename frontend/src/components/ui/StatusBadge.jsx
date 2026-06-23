import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

const variantStyles = {
  success: 'bg-[rgba(74,222,128,0.1)] text-success border-success/20',
  warning: 'bg-[rgba(251,191,36,0.1)] text-warning border-warning/20',
  error: 'bg-[rgba(248,113,113,0.1)] text-error border-error/20',
  info: 'bg-[rgba(96,165,250,0.1)] text-info border-info/20',
  neutral: 'bg-surface-raised text-foreground-muted border-border',
};

function StatusBadge({ children, variant = 'neutral', className }) {
  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

StatusBadge.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['success', 'warning', 'error', 'info', 'neutral']),
  className: PropTypes.string,
};

export default StatusBadge;
