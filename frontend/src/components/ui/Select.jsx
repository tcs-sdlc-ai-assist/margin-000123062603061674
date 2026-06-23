import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

function Select({ id, label, value, onChange, options, placeholder, required = false, disabled = false, error, className }) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
          {required && <span className="text-error ml-0.5" aria-hidden="true">*</span>}
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        aria-required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={clsx(
          'min-h-[44px] appearance-none bg-surface border border-border rounded-md px-3 py-2 text-foreground',
          'focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring',
          'motion-safe:transition-all motion-safe:duration-fast',
          error && 'border-error focus:ring-error/50 focus:border-error',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} role="alert" className="text-sm text-error mt-0.5">
          {error}
        </p>
      )}
    </div>
  );
}

Select.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  placeholder: PropTypes.string,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  error: PropTypes.string,
  className: PropTypes.string,
};

export default Select;
