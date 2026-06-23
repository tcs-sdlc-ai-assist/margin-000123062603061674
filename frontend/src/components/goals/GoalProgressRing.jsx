import React from 'react';
import PropTypes from 'prop-types';

function GoalProgressRing({ current, target, label }) {
  const size = 180;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = target > 0 ? Math.min(current / target, 1) : 0;
  const offset = circumference - progress * circumference;
  const pct = Math.round(progress * 100);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`${label}: ${current} of ${target}, ${pct}% complete`}
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#2e2a22"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f5c469"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            className="motion-safe:transition-all motion-safe:duration-slow"
            style={{ filter: 'drop-shadow(0 0 6px rgba(245, 196, 105, 0.3))' }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-display font-bold text-lamp">{current}</span>
          <span className="text-xs text-foreground-muted">of {target} {label}</span>
        </div>
      </div>
      <span className="text-sm text-foreground-muted">{pct}% complete</span>
    </div>
  );
}

GoalProgressRing.propTypes = {
  current: PropTypes.number.isRequired,
  target: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
};

export default GoalProgressRing;
