import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { BookOpen, Star, Plus, Clock, FileText } from 'lucide-react';
import { useUpdateEntry } from '../../api/library';
import { useHighlights } from '../../api/highlights';
import { useSessions } from '../../api/sessions';
import ProgressRing from '../progress/ProgressRing';
import LogSessionSheet from '../progress/LogSessionSheet';
import StatusBadge from '../ui/StatusBadge';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Skeleton from '../ui/Skeleton';
import { useToast } from '../ui/Toast';

const shelfOptions = [
  { value: 'want_to_read', label: 'Want to Read' },
  { value: 'reading', label: 'Reading' },
  { value: 'finished', label: 'Finished' },
];

const shelfBadgeVariant = {
  want_to_read: 'info',
  reading: 'warning',
  finished: 'success',
};

const shelfLabel = {
  want_to_read: 'Want to Read',
  reading: 'Reading',
  finished: 'Finished',
};

function RatingInput({ value, onChange }) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className={clsx(
            'p-0.5 motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded',
            (hovered || value) >= star ? 'text-lamp' : 'text-border'
          )}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          role="radio"
          aria-checked={(value || 0) === star}
        >
          <Star
            size={20}
            fill={(hovered || value) >= star ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  );
}

RatingInput.propTypes = {
  value: PropTypes.number,
  onChange: PropTypes.func.isRequired,
};

function NoteEditor({ value, onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="book-note" className="text-sm font-medium text-foreground">
        Notes
      </label>
      <textarea
        id="book-note"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write your thoughts about this book…"
        rows={4}
        className="min-h-[88px] resize-y"
      />
    </div>
  );
}

NoteEditor.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
};

function TagManager({ tags, onChange }) {
  const [input, setInput] = useState('');

  const handleAdd = useCallback(() => {
    const tag = input.trim();
    if (tag && !(tags || []).includes(tag)) {
      onChange([...(tags || []), tag]);
      setInput('');
    }
  }, [input, tags, onChange]);

  const handleRemove = useCallback(
    (tag) => {
      onChange((tags || []).filter((t) => t !== tag));
    },
    [tags, onChange]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAdd();
      }
    },
    [handleAdd]
  );

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="book-tags" className="text-sm font-medium text-foreground">
        Tags
      </label>
      <div className="flex flex-wrap gap-2 mb-2">
        {(tags || []).map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-surface-raised border border-border px-2.5 py-0.5 text-xs text-foreground"
          >
            {tag}
            <button
              type="button"
              onClick={() => handleRemove(tag)}
              className="text-foreground-muted hover:text-foreground ml-0.5"
              aria-label={`Remove tag ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          id="book-tags"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a tag…"
          className="flex-1 min-h-[36px] text-sm"
        />
        <Button variant="ghost" size="sm" onClick={handleAdd} disabled={!input.trim()}>
          <Plus size={14} aria-hidden="true" className="mr-1" />
          Add
        </Button>
      </div>
    </div>
  );
}

TagManager.propTypes = {
  tags: PropTypes.arrayOf(PropTypes.string),
  onChange: PropTypes.func.isRequired,
};

function BookDetailView({ entry, className }) {
  const { addToast } = useToast();
  const updateEntry = useUpdateEntry();
  const { data: highlightsData } = useHighlights(entry?.id);
  const { data: sessionsData } = useSessions(entry?.id);
  const [sessionSheetOpen, setSessionSheetOpen] = useState(false);

  const book = entry?.book || entry || {};
  const coverSrc = book.cover_url || book.coverUrl || null;
  const title = book.title || 'Untitled';
  const author = book.author || book.authors?.join(', ') || 'Unknown';
  const totalPages = book.page_count || 0;
  const currentPage = entry?.current_page || 0;
  const percentage = totalPages > 0 ? Math.round((currentPage / totalPages) * 100) : 0;
  const shelf = entry?.shelf || 'want_to_read';

  const highlights = highlightsData?.data || highlightsData || [];
  const sessions = sessionsData?.data || sessionsData || [];

  const handleUpdate = useCallback(
    (field, value) => {
      if (!entry?.id) return;
      updateEntry.mutate(
        { entryId: entry.id, [field]: value },
        {
          onSuccess: () => {
            addToast({ title: 'Updated', variant: 'success' });
          },
          onError: () => {
            addToast({ title: 'Update failed', variant: 'error' });
          },
        }
      );
    },
    [entry?.id, updateEntry, addToast]
  );

  if (!entry) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="w-48 aspect-[2/3] rounded-xl" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-5 w-40" />
      </div>
    );
  }

  return (
    <div className={clsx('space-y-8', className)}>
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-40 md:w-48 shrink-0 aspect-[2/3] rounded-xl overflow-hidden bg-surface-raised shadow-md">
          {coverSrc ? (
            <img
              src={coverSrc}
              alt={`Cover of ${title}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-foreground-muted">
              <BookOpen size={48} strokeWidth={1.5} aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0 space-y-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">{title}</h1>
            <p className="text-foreground-muted mt-1">{author}</p>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <ProgressRing
              percentage={percentage}
              size="lg"
              label={`${percentage}% complete, page ${currentPage} of ${totalPages}`}
            />
            <div className="space-y-1">
              <StatusBadge variant={shelfBadgeVariant[shelf] || 'neutral'}>
                {shelfLabel[shelf] || shelf}
              </StatusBadge>
              <p className="text-sm text-foreground-muted">
                Page {currentPage} of {totalPages}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <Select
              id="detail-shelf"
              label="Shelf"
              value={shelf}
              onChange={(e) => handleUpdate('shelf', e.target.value)}
              options={shelfOptions}
              className="w-48"
            />
            <Button
              variant="primary"
              onClick={() => setSessionSheetOpen(true)}
            >
              <Clock size={16} aria-hidden="true" className="mr-2" />
              Log Session
            </Button>
          </div>
        </div>
      </div>

      {/* Rating */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-foreground">Rating</h3>
        <RatingInput
          value={entry.rating || 0}
          onChange={(val) => handleUpdate('rating', val)}
        />
      </div>

      {/* Notes */}
      <NoteEditor
        value={entry.note || ''}
        onChange={(val) => handleUpdate('note', val)}
      />

      {/* Tags */}
      <TagManager
        tags={entry.tags || []}
        onChange={(val) => handleUpdate('tags', val)}
      />

      {/* Highlights */}
      <div className="space-y-3">
        <h3 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
          <FileText size={18} aria-hidden="true" />
          Highlights ({highlights.length})
        </h3>
        {highlights.length === 0 ? (
          <p className="text-sm text-foreground-muted">No highlights yet.</p>
        ) : (
          <ul className="space-y-2">
            {highlights.map((h, idx) => (
              <li
                key={h.id || idx}
                className="rounded-xl bg-surface border border-border p-4 text-sm"
              >
                <blockquote className="font-literary italic text-foreground">
                  &ldquo;{h.text || h.content}&rdquo;
                </blockquote>
                {h.page && (
                  <p className="text-xs text-foreground-muted mt-1">Page {h.page}</p>
                )}
                {h.note && (
                  <p className="text-xs text-foreground-muted mt-1">{h.note}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Sessions */}
      <div className="space-y-3">
        <h3 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
          <Clock size={18} aria-hidden="true" />
          Reading Sessions ({sessions.length})
        </h3>
        {sessions.length === 0 ? (
          <p className="text-sm text-foreground-muted">No sessions logged yet.</p>
        ) : (
          <ul className="space-y-2">
            {sessions.map((s, idx) => (
              <li
                key={s.id || idx}
                className="flex items-center justify-between rounded-xl bg-surface border border-border p-4 text-sm"
              >
                <div>
                  <p className="text-foreground font-medium">
                    {s.pages_read} page{s.pages_read !== 1 ? 's' : ''} read
                  </p>
                  {s.minutes > 0 && (
                    <p className="text-xs text-foreground-muted">{s.minutes} min</p>
                  )}
                </div>
                <p className="text-xs text-foreground-muted">
                  {s.created_at
                    ? new Date(s.created_at).toLocaleDateString()
                    : ''}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Log Session Sheet */}
      <LogSessionSheet
        open={sessionSheetOpen}
        onOpenChange={setSessionSheetOpen}
        entryId={entry.id}
        currentPage={currentPage}
        totalPages={totalPages}
      />
    </div>
  );
}

BookDetailView.propTypes = {
  entry: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    book: PropTypes.object,
    shelf: PropTypes.string,
    current_page: PropTypes.number,
    rating: PropTypes.number,
    note: PropTypes.string,
    tags: PropTypes.arrayOf(PropTypes.string),
    cover_url: PropTypes.string,
    coverUrl: PropTypes.string,
    title: PropTypes.string,
    author: PropTypes.string,
    page_count: PropTypes.number,
  }),
  className: PropTypes.string,
};

export default BookDetailView;
