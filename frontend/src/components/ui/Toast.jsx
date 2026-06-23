import React, { createContext, useCallback, useContext, useState } from 'react';
import PropTypes from 'prop-types';
import * as ToastPrimitive from '@radix-ui/react-toast';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import clsx from 'clsx';

const variantStyles = {
  success: 'border-success/30 bg-[rgba(74,222,128,0.1)]',
  error: 'border-error/30 bg-[rgba(248,113,113,0.1)]',
  warning: 'border-warning/30 bg-[rgba(251,191,36,0.1)]',
  info: 'border-info/30 bg-[rgba(96,165,250,0.1)]',
};

const variantIcons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const variantIconColors = {
  success: 'text-success',
  error: 'text-error',
  warning: 'text-warning',
  info: 'text-info',
};

const ToastContext = createContext(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

function ToastItem({ id, title, description, variant = 'info', onRemove }) {
  const Icon = variantIcons[variant];

  return (
    <ToastPrimitive.Root
      className={clsx(
        'rounded-xl border p-4 shadow-lg flex items-start gap-3',
        'bg-surface',
        variantStyles[variant],
        'motion-safe:data-[state=open]:animate-[slideIn_200ms_ease-out]',
        'motion-safe:data-[state=closed]:animate-[fadeOut_150ms_ease-in]'
      )}
      duration={5000}
      onOpenChange={(open) => {
        if (!open) onRemove(id);
      }}
    >
      <Icon size={20} className={clsx('shrink-0 mt-0.5', variantIconColors[variant])} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        {title && (
          <ToastPrimitive.Title className="text-sm font-semibold text-foreground">
            {title}
          </ToastPrimitive.Title>
        )}
        {description && (
          <ToastPrimitive.Description className="text-sm text-foreground-muted mt-0.5">
            {description}
          </ToastPrimitive.Description>
        )}
      </div>
      <ToastPrimitive.Close asChild>
        <button
          className="inline-flex items-center justify-center rounded-md p-1 text-foreground-muted hover:text-foreground min-w-[44px] min-h-[44px] -mr-2 -mt-2"
          aria-label="Dismiss"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}

ToastItem.propTypes = {
  id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  title: PropTypes.string,
  description: PropTypes.string,
  variant: PropTypes.oneOf(['success', 'error', 'warning', 'info']),
  onRemove: PropTypes.func.isRequired,
};

let toastCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ title, description, variant = 'info' }) => {
    toastCounter += 1;
    const id = toastCounter;
    setToasts((prev) => [...prev, { id, title, description, variant }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      <ToastPrimitive.Provider swipeDirection="right">
        {children}
        <ToastPrimitive.Viewport
          className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-full max-w-sm"
          aria-live="polite"
          aria-label="Notifications"
        />
        {toasts.map((toast) => (
          <ToastItem key={toast.id} {...toast} onRemove={removeToast} />
        ))}
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}

ToastProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ToastProvider;
