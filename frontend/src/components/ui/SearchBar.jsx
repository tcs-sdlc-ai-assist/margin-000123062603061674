import React from 'react';
import PropTypes from 'prop-types';
import { Search, X } from 'lucide-react';
import clsx from 'clsx';

function SearchBar({ value, onChange, placeholder = 'Search…', className, ...rest }) {
  return (
    <div className={clsx('relative', className)}>
      <Search
        size={20}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-10 pr-10 min-h-[44px]"
        {...rest}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange({ target: { value: '' } })}
          className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-md p-1 text-foreground-muted hover:text-foreground min-w-[44px] min-h-[44px]"
          aria-label="Clear search"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

SearchBar.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  className: PropTypes.string,
};

export default SearchBar;
