import React, { useState, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { useShelves } from '../../api/shelves';
import Select from '../ui/Select';
import SearchBar from '../ui/SearchBar';

function LibraryFilterBar({ filters, onFilterChange, className }) {
  const { data: shelvesData } = useShelves();
  const [query, setQuery] = useState(filters?.query || '');

  const shelves = shelvesData?.data || shelvesData || [];
  const shelfOptions = [
    { value: '', label: 'All Shelves' },
    { value: 'want_to_read', label: 'Want to Read' },
    { value: 'reading', label: 'Reading' },
    { value: 'finished', label: 'Finished' },
    ...shelves
      .filter((s) => !s.is_default && s.id !== 'want_to_read' && s.id !== 'reading' && s.id !== 'finished')
      .map((s) => ({ value: s.id, label: s.name })),
  ];

  const tagOptions = [
    { value: '', label: 'All Tags' },
  ];

  useEffect(() => {
    setQuery(filters?.query || '');
  }, [filters?.query]);

  const handleShelfChange = useCallback(
    (e) => {
      onFilterChange({ ...filters, shelf: e.target.value });
    },
    [filters, onFilterChange]
  );

  const handleTagChange = useCallback(
    (e) => {
      onFilterChange({ ...filters, tag: e.target.value });
    },
    [filters, onFilterChange]
  );

  const handleQueryChange = useCallback(
    (e) => {
      const val = e.target.value;
      setQuery(val);
      onFilterChange({ ...filters, query: val });
    },
    [filters, onFilterChange]
  );

  return (
    <div
      className={clsx(
        'flex flex-col sm:flex-row items-stretch sm:items-end gap-3',
        className
      )}
    >
      <Select
        id="filter-shelf"
        label="Shelf"
        value={filters?.shelf || ''}
        onChange={handleShelfChange}
        options={shelfOptions}
        className="sm:w-48"
      />
      <Select
        id="filter-tag"
        label="Tag"
        value={filters?.tag || ''}
        onChange={handleTagChange}
        options={tagOptions}
        className="sm:w-40"
      />
      <SearchBar
        value={query}
        onChange={handleQueryChange}
        placeholder="Search your library…"
        className="flex-1"
      />
    </div>
  );
}

LibraryFilterBar.propTypes = {
  filters: PropTypes.shape({
    shelf: PropTypes.string,
    tag: PropTypes.string,
    query: PropTypes.string,
  }),
  onFilterChange: PropTypes.func.isRequired,
  className: PropTypes.string,
};

export default LibraryFilterBar;
