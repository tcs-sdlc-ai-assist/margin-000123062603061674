import React from 'react';
import PropTypes from 'prop-types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

function getPageNumbers(currentPage, totalPages) {
  const pages = [];
  const delta = 1;
  const left = Math.max(2, currentPage - delta);
  const right = Math.min(totalPages - 1, currentPage + delta);

  pages.push(1);
  if (left > 2) pages.push('...');
  for (let i = left; i <= right; i++) {
    pages.push(i);
  }
  if (right < totalPages - 1) pages.push('...');
  if (totalPages > 1) pages.push(totalPages);

  return pages;
}

function Pagination({ currentPage, totalPages, onPageChange, className }) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <nav aria-label="Pagination" className={clsx('flex items-center justify-center gap-1', className)}>
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="inline-flex items-center justify-center rounded-md p-2 text-foreground-muted hover:text-foreground hover:bg-surface-raised disabled:opacity-50 disabled:pointer-events-none min-w-[44px] min-h-[44px] motion-safe:transition-colors"
        aria-label="Previous page"
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </button>

      {pages.map((page, idx) =>
        page === '...' ? (
          <span key={`ellipsis-${idx}`} className="px-2 text-foreground-muted select-none">
            …
          </span>
        ) : (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={page === currentPage ? 'page' : undefined}
            className={clsx(
              'inline-flex items-center justify-center rounded-md min-w-[44px] min-h-[44px] text-sm font-medium motion-safe:transition-colors',
              page === currentPage
                ? 'bg-lamp text-night'
                : 'text-foreground-muted hover:text-foreground hover:bg-surface-raised'
            )}
          >
            {page}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="inline-flex items-center justify-center rounded-md p-2 text-foreground-muted hover:text-foreground hover:bg-surface-raised disabled:opacity-50 disabled:pointer-events-none min-w-[44px] min-h-[44px] motion-safe:transition-colors"
        aria-label="Next page"
      >
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </nav>
  );
}

Pagination.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  className: PropTypes.string,
};

export default Pagination;
