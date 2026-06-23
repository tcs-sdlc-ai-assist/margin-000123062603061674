import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

function Card({ children, hoverable = false, className, ...rest }) {
  return (
    <div
      className={clsx(
        'rounded-2xl bg-surface border border-border shadow-md p-6',
        hoverable &&
          'motion-safe:transition-all motion-safe:duration-normal hover:translate-y-[-2px] hover:shadow-glow cursor-pointer',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  hoverable: PropTypes.bool,
  className: PropTypes.string,
};

export default Card;
