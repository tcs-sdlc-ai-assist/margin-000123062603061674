import React, { useState } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
};

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function Avatar({ src, alt, name, size = 'md', className }) {
  const [imgError, setImgError] = useState(false);
  const showImage = src && !imgError;

  return (
    <div
      className={clsx(
        'inline-flex items-center justify-center rounded-full bg-surface-raised border border-border font-medium text-foreground-muted overflow-hidden shrink-0',
        sizes[size],
        className
      )}
      aria-label={alt || name}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt || name || ''}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </div>
  );
}

Avatar.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string,
  name: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
};

export default Avatar;
