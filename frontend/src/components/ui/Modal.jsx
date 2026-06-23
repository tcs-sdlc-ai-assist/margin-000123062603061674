import React from 'react';
import PropTypes from 'prop-types';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import clsx from 'clsx';

function Modal({ open, onOpenChange, title, description, children, className }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-night/60 backdrop-blur-sm motion-safe:animate-[fadeIn_200ms_ease-out] data-[state=closed]:motion-safe:animate-[fadeOut_150ms_ease-in]" />
        <Dialog.Content
          aria-modal="true"
          className={clsx(
            'fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2',
            'rounded-2xl bg-surface border border-border p-6 shadow-lg',
            'focus:outline-none',
            'motion-safe:animate-[scaleIn_200ms_ease-out] data-[state=closed]:motion-safe:animate-[scaleOut_150ms_ease-in]',
            className
          )}
        >
          {title && (
            <Dialog.Title className="text-lg font-display font-semibold text-foreground mb-1">
              {title}
            </Dialog.Title>
          )}
          {description && (
            <Dialog.Description className="text-sm text-foreground-muted mb-4">
              {description}
            </Dialog.Description>
          )}
          {children}
          <Dialog.Close asChild>
            <button
              className="absolute top-4 right-4 inline-flex items-center justify-center rounded-md p-1 text-foreground-muted hover:text-foreground hover:bg-surface-raised motion-safe:transition-colors min-w-[44px] min-h-[44px]"
              aria-label="Close"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

Modal.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  title: PropTypes.string,
  description: PropTypes.string,
  children: PropTypes.node,
  className: PropTypes.string,
};

export default Modal;
