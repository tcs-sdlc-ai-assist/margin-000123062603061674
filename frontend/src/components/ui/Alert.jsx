import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { CheckCircle, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import clsx from 'clsx';

const variantStyles = {
  info: 'border-info/30 bg-[rgba(96,165,250,0.1)]',
  success: 'border-success/30 bg-[rgba(74,222,128,0.1)]',
  warning: 'border-warning/30 bg-[rgba(251,191,36,0.1)]',
  error: 'border-error/30 bg-[rgba(248,113,113,0.1)]',
};

const variantIcons = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertCircle,
};

const variantIconColors = {
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
};

function Alert({ variant = 'info', title, description, dismissible = false, className }) {
  const [dismissed, setDismissed] = useState(false);
  const Icon = variantIcons[variant];

  if (dismissed) return null;

  return (
    <div
      role="alert"
      className={clsx(
        'rounded-xl border p-4 flex items-start gap-3',
        variantStyles[variant],
        className
      )}
    >
      <Icon size={20} className={clsx('shrink-0 mt-0.5', variantIconColors[variant])} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        {title && <p className="text-sm font-semibold text-foreground">{title}</p>}
        {description && <p className="text-sm text-foreground-muted mt-0.5">{description}</p>}
      </div>
      {dismissible && (
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="inline-flex items-center justify-center rounded-md p-1 text-foreground-muted hover:text-foreground min-w-[44px] min-h-[44px] -mr-2 -mt-2"
          aria-label="Dismiss alert"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

Alert.propTypes = {
  variant: PropTypes.oneOf(['info', 'success', 'warning', 'error']),
  title: PropTypes.string,
  description: PropTypes.string,
  dismissible: PropTypes.bool,
  className: PropTypes.string,
};

export default Alert;
