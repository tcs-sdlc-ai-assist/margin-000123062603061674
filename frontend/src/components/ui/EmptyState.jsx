import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import Button from './Button';

function EmptyState({ icon: Icon, title, description, actionLabel, onAction, className }) {
  return (
    <div className={clsx('flex flex-col items-center justify-center text-center py-16 px-6', className)}>
      {Icon && (
        <div className="mb-4 text-foreground-muted">
          <Icon size={48} strokeWidth={1.5} aria-hidden="true" />
        </div>
      )}
      {title && (
        <h3 className="text-lg font-display font-semibold text-foreground mb-2">{title}</h3>
      )}
      {description && (
        <p className="text-sm text-foreground-muted max-w-sm mb-6">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button variant="primary" size="md" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.elementType,
  title: PropTypes.string,
  description: PropTypes.string,
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
  className: PropTypes.string,
};

export default EmptyState;
