import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { BookOpen } from 'lucide-react';
import ProgressRing from '../progress/ProgressRing';
import StatusBadge from '../ui/StatusBadge';

const shelfBadgeVariant = {
  'want_to_read': 'info',
  'reading': 'warning',
  'finished': 'success',
};

const shelfLabel = {
  'want_to_read': 'Want to Read',
  'reading': 'Reading',
  'finished': 'Finished',
};

function BookCard({ item, onClick, className }) {
  const book = item.book || item;
  const coverSrc = book.cover_url || book.coverUrl || null;
  const title = book.title || 'Untitled';
  const author = book.author || book.authors?.join(', ') || 'Unknown';
  const shelf = item.shelf || item.shelf_name || '';
  const totalPages = book.page_count || 0;
  const currentPage = item.current_page || 0;
  const percentage = totalPages > 0 ? Math.round((currentPage / totalPages) * 100) : 0;

  const badgeVariant = shelfBadgeVariant[shelf] || 'neutral';
  const badgeLabel = shelfLabel[shelf] || shelf;

  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'flex flex-col rounded-2xl bg-surface border border-border p-3 text-left w-full',
        'motion-safe:transition-all motion-safe:duration-normal',
        'hover:translate-y-[-2px] hover:shadow-glow cursor-pointer',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        className
      )}
    >
      <div className="w-full aspect-[2/3] rounded-lg overflow-hidden bg-surface-raised mb-3">
        {coverSrc ? (
          <img
            src={coverSrc}
            alt={`Cover of ${title}`}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-foreground-muted">
            <BookOpen size={32} strokeWidth={1.5} aria-hidden="true" />
          </div>
        )}
      </div>
      <h3 className="text-sm font-semibold text-foreground truncate w-full">{title}</h3>
      <p className="text-xs text-foreground-muted truncate w-full mt-0.5">{author}</p>
      <div className="flex items-center justify-between mt-auto pt-2 w-full">
        <ProgressRing
          percentage={percentage}
          size="sm"
          label={`${percentage}% complete, page ${currentPage} of ${totalPages}`}
        />
        {badgeLabel && (
          <StatusBadge variant={badgeVariant}>{badgeLabel}</StatusBadge>
        )}
      </div>
    </button>
  );
}

BookCard.propTypes = {
  item: PropTypes.shape({
    book: PropTypes.object,
    shelf: PropTypes.string,
    shelf_name: PropTypes.string,
    current_page: PropTypes.number,
    cover_url: PropTypes.string,
    coverUrl: PropTypes.string,
    title: PropTypes.string,
    author: PropTypes.string,
    authors: PropTypes.arrayOf(PropTypes.string),
    page_count: PropTypes.number,
  }).isRequired,
  onClick: PropTypes.func,
  className: PropTypes.string,
};

export default BookCard;
