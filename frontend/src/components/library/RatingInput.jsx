import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Star } from 'lucide-react';
import clsx from 'clsx';

const STARS = [1, 2, 3, 4, 5];

function RatingInput({ value = 0, onChange }) {
  const [hovered, setHovered] = useState(0);

  const handleClick = useCallback(
    (star) => {
      if (star === value) {
        onChange(0);
      } else {
        onChange(star);
      }
    },
    [value, onChange]
  );

  const handleKeyDown = useCallback(
    (e) => {
      let next = value;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        next = Math.min(5, value + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        next = Math.max(0, value - 1);
      }
      if (next !== value) {
        onChange(next);
      }
    },
    [value, onChange]
  );

  const displayValue = hovered || value;

  return (
    <div
      role="slider"
      aria-label={`Rating: ${value} out of 5`}
      aria-valuemin={0}
      aria-valuemax={5}
      aria-valuenow={value}
      aria-valuetext={`${value} out of 5 stars`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded"
    >
      {STARS.map((star) => {
        const filled = star <= displayValue;
        return (
          <button
            key={star}
            type="button"
            tabIndex={-1}
            onClick={() => handleClick(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            className={clsx(
              'p-0.5 rounded motion-safe:transition-colors motion-safe:duration-fast',
              'hover:scale-110 motion-safe:transition-transform',
              'min-w-[28px] min-h-[28px] inline-flex items-center justify-center'
            )}
            aria-hidden="true"
          >
            <Star
              size={20}
              className={clsx(
                filled ? 'text-lamp fill-lamp' : 'text-foreground-muted'
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

RatingInput.propTypes = {
  value: PropTypes.number,
  onChange: PropTypes.func.isRequired,
};

export default RatingInput;
