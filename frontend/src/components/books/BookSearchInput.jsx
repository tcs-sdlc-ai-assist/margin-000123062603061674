import React, { useState, useEffect, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import SearchBar from '../ui/SearchBar';

function BookSearchInput({ value, onChange, onSearch, placeholder = 'Search books by title, author, or ISBN…', className }) {
  const [localValue, setLocalValue] = useState(value || '');
  const timerRef = useRef(null);

  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);

  const handleChange = useCallback(
    (e) => {
      const newVal = e.target.value;
      setLocalValue(newVal);

      if (onChange) {
        onChange(newVal);
      }

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        if (onSearch) {
          onSearch(newVal);
        }
      }, 300);
    },
    [onChange, onSearch]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <SearchBar
      value={localValue}
      onChange={handleChange}
      placeholder={placeholder}
      className={className}
    />
  );
}

BookSearchInput.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  onSearch: PropTypes.func,
  placeholder: PropTypes.string,
  className: PropTypes.string,
};

export default BookSearchInput;
