import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

const sizeMap = {
  sm: { dim: 40, stroke: 3, fontSize: 'text-[10px]' },
  md: { dim: 64, stroke: 4, fontSize: 'text-xs' },
  lg: { dim: 96, stroke: 5, fontSize: 'text-base' },
};

function ProgressRing({ percentage = 0, size = 'md', label, className }) {
  const { dim, stroke, fontSize } = sizeMap[size] || sizeMap.md;
  const radius = (dim - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  const ariaLabel = label || `${Math.round(clamped)}% complete`;

  return (
    <div
      className={clsx('relative inline-flex items-center justify-center', className)}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
    >
      <svg
        width={dim}
        height={dim}
        viewBox={`0 0 ${dim} ${dim}`}
        className="transform -rotate-90"
      >
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-border"
        />
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-lamp motion-safe:transition-all motion-safe:duration-slow"
        />
      </svg>
      <span
        className={clsx(
          'absolute font-semibold text-foreground',
          fontSize
        )}
        aria-hidden="true"
      >
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

ProgressRing.propTypes = {
  percentage: PropTypes.number,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  label: PropTypes.string,
  className: PropTypes.string,
};

export default ProgressRing;
