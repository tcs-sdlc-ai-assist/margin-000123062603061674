import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

const variants = {
  primary:
    'bg-lamp text-night font-semibold shadow-glow hover:bg-primary-500 hover:shadow-glow-lg motion-safe:transition-all motion-safe:duration-normal',
  secondary:
    'bg-surface border border-border text-foreground hover:bg-surface-raised motion-safe:transition-all motion-safe:duration-normal',
  ghost:
    'bg-transparent text-foreground hover:bg-surface motion-safe:transition-all motion-safe:duration-normal',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm min-h-[36px]',
  md: 'px-4 py-2 text-base min-h-[44px]',
  lg: 'px-6 py-3 text-lg min-h-[52px]',
};

function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className,
  type = 'button',
  onClick,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        'inline-flex items-center justify-center rounded-full font-body focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        variants[variant],
        sizes[size],
        disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

Button.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'ghost']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  disabled: PropTypes.bool,
  className: PropTypes.string,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  onClick: PropTypes.func,
};

export default Button;
