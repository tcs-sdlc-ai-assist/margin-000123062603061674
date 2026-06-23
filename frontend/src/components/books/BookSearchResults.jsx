import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { BookOpen } from 'lucide-react';
import Button from '../ui/Button';
import Skeleton from '../ui/Skeleton';
import EmptyState from '../ui/EmptyState';

function BookSearchResultCard({ book, onAdd }) {
  const coverSrc = book.cover_url || book.coverUrl || null;

  return (
    <div className="flex gap-4 rounded-2xl bg-surface border border-border p-4 motion-safe:transition-all motion-safe:duration-normal hover:translate-y-[-2px] hover:shadow-glow">
      <div className="w-20 shrink-0 aspect-[2/3] rounded-lg overflow-hidden bg-surface-raised">
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={`Cover of ${book.title}`}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-foreground-muted">
            <BookOpen size={28} strokeWidth={1.5} aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-col flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-foreground truncate">{book.title}</h3>
        <p className="text-xs text-foreground-muted truncate mt-0.5">
          {book.author || book.authors?.join(', ') || 'Unknown author'}
        </p>
        {book.page_count > 0 && (
          <p className="text-xs text-foreground-muted mt-1">
            {book.page_count} pages
          </p>
        )}
        <div className="mt-auto pt-3">
          <Button variant="primary" size="sm" onClick={() => onAdd(book)}>
            Add to Library
          </Button>
        </div>
      </div>
    </div>
  );
}

BookSearchResultCard.propTypes = {
  book: PropTypes.shape({
    title: PropTypes.string.isRequired,
    author: PropTypes.string,
    authors: PropTypes.arrayOf(PropTypes.string),
    cover_url: PropTypes.string,
    coverUrl: PropTypes.string,
    page_count: PropTypes.number,
  }).isRequired,
  onAdd: PropTypes.func.isRequired,
};

function BookSearchResultsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex gap-4 rounded-2xl bg-surface border border-border p-4">
          <Skeleton className="w-20 aspect-[2/3] rounded-lg" />
          <div className="flex flex-col flex-1 gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-1/4 mt-1" />
            <Skeleton className="h-9 w-28 mt-auto rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function BookSearchResults({ results, isLoading, onAdd, className }) {
  if (isLoading) {
    return <BookSearchResultsSkeleton />;
  }

  if (!results || results.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No results found"
        description="Try a different search term or add your book manually."
        className={className}
      />
    );
  }

  return (
    <div className={clsx('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4', className)}>
      {results.map((book, idx) => (
        <BookSearchResultCard
          key={book.id || book.isbn || idx}
          book={book}
          onAdd={onAdd}
        />
      ))}
    </div>
  );
}

BookSearchResults.propTypes = {
  results: PropTypes.arrayOf(PropTypes.object),
  isLoading: PropTypes.bool,
  onAdd: PropTypes.func.isRequired,
  className: PropTypes.string,
};

export default BookSearchResults;
