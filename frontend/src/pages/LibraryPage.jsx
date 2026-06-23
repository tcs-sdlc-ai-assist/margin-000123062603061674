import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { Library } from 'lucide-react';
import { useLibrary } from '../api/library';
import LibraryFilterBar from '../components/library/LibraryFilterBar';
import ShelfManager from '../components/library/ShelfManager';
import CoverGrid from '../components/library/CoverGrid';
import Pagination from '../components/ui/Pagination';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';

function LibraryPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <Skeleton className="h-11 w-48" />
        <Skeleton className="h-11 w-40" />
        <Skeleton className="h-11 flex-1" />
      </div>
      <Skeleton className="h-11 w-full" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="w-full aspect-[2/3] rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

function LibraryPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ shelf: '', tag: '', query: '' });
  const [activeShelf, setActiveShelf] = useState('all');
  const [page, setPage] = useState(1);

  const queryParams = {
    ...(activeShelf && activeShelf !== 'all' ? { shelf: activeShelf } : {}),
    ...(filters.shelf ? { shelf: filters.shelf } : {}),
    ...(filters.tag ? { tag: filters.tag } : {}),
    ...(filters.query ? { q: filters.query } : {}),
    page,
    page_size: 24,
  };

  const { data, isLoading, isError } = useLibrary(queryParams);

  const items = data?.data || data?.items || (Array.isArray(data) ? data : []);
  const totalPages = data?.total_pages || data?.totalPages || 1;

  const handleBookClick = useCallback(
    (item) => {
      const entryId = item.id || item.entry_id;
      if (entryId) {
        navigate(`/library/${entryId}`);
      }
    },
    [navigate]
  );

  const handleShelfChange = useCallback(
    (shelf) => {
      setActiveShelf(shelf);
      setPage(1);
    },
    []
  );

  const handleFilterChange = useCallback(
    (newFilters) => {
      setFilters(newFilters);
      setPage(1);
    },
    []
  );

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-6">My Library</h1>
        <LibraryPageSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold text-foreground mb-6">My Library</h1>

      <LibraryFilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        className="mb-6"
      />

      <ShelfManager
        activeShelf={activeShelf}
        onShelfChange={handleShelfChange}
      >
        {isError ? (
          <EmptyState
            icon={Library}
            title="Something went wrong"
            description="We couldn't load your library. Please try again."
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Library}
            title="Your library is empty"
            description="Search for books and add them to start building your reading collection."
            actionLabel="Search Books"
            onAction={() => navigate('/search')}
          />
        ) : (
          <>
            <CoverGrid
              items={items}
              onBookClick={handleBookClick}
              className="mt-4"
            />
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              className="mt-8"
            />
          </>
        )}
      </ShelfManager>
    </div>
  );
}

export default LibraryPage;
