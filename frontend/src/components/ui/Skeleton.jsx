import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

function Skeleton({ className, ...rest }) {
  return (
    <div
      className={clsx(
        'rounded-md bg-surface-raised motion-safe:animate-pulse',
        className
      )}
      aria-hidden="true"
      {...rest}
    />
  );
}

Skeleton.propTypes = {
  className: PropTypes.string,
};

export default Skeleton;
