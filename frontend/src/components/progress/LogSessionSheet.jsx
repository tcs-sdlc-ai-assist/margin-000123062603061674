import React, { useState, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { useQueryClient } from '@tanstack/react-query';
import { useLogSession } from '../../api/sessions';
import Modal from '../ui/Modal';
import FormField from '../ui/FormField';
import Button from '../ui/Button';
import { useToast } from '../ui/Toast';

function LogSessionSheet({ open, onOpenChange, entryId, currentPage = 0, totalPages = 0 }) {
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const logSession = useLogSession();

  const [pagesRead, setPagesRead] = useState('');
  const [minutes, setMinutes] = useState('');
  const [newCurrentPage, setNewCurrentPage] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setPagesRead('');
      setMinutes('');
      setNewCurrentPage(String(currentPage));
      setErrors({});
    }
  }, [open, currentPage]);

  const validate = useCallback(() => {
    const errs = {};
    const pages = Number(pagesRead);
    if (!pagesRead || isNaN(pages) || pages < 1) {
      errs.pagesRead = 'Enter pages read (at least 1)';
    }
    const mins = Number(minutes);
    if (minutes && (isNaN(mins) || mins < 0)) {
      errs.minutes = 'Enter a valid number of minutes';
    }
    const cp = Number(newCurrentPage);
    if (newCurrentPage && (isNaN(cp) || cp < 0)) {
      errs.currentPage = 'Enter a valid page number';
    }
    if (totalPages > 0 && cp > totalPages) {
      errs.currentPage = `Cannot exceed ${totalPages} pages`;
    }
    return errs;
  }, [pagesRead, minutes, newCurrentPage, totalPages]);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const errs = validate();
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }

      const data = {
        entryId,
        pages_read: Number(pagesRead),
        ...(minutes ? { minutes: Number(minutes) } : {}),
        ...(newCurrentPage ? { current_page: Number(newCurrentPage) } : {}),
      };

      // Optimistic update: immediately update library cache
      queryClient.setQueriesData({ queryKey: ['library'] }, (old) => {
        if (!old) return old;
        const items = old.data || old;
        if (!Array.isArray(items)) return old;
        const updated = items.map((item) => {
          if (item.id === entryId) {
            return {
              ...item,
              current_page: data.current_page ?? (item.current_page + data.pages_read),
            };
          }
          return item;
        });
        return old.data ? { ...old, data: updated } : updated;
      });

      logSession.mutate(data, {
        onSuccess: () => {
          addToast({ title: 'Session logged', variant: 'success' });
          onOpenChange(false);
        },
        onError: () => {
          // Revert optimistic update
          queryClient.invalidateQueries({ queryKey: ['library'] });
          addToast({ title: 'Failed to log session', variant: 'error' });
        },
      });
    },
    [validate, entryId, pagesRead, minutes, newCurrentPage, logSession, queryClient, addToast, onOpenChange]
  );

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Log Reading Session"
      description="Record your reading progress."
    >
      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <FormField
          id="session-pages-read"
          label="Pages Read"
          type="number"
          value={pagesRead}
          onChange={(e) => {
            setPagesRead(e.target.value);
            setErrors((prev) => { const n = { ...prev }; delete n.pagesRead; return n; });
          }}
          placeholder="e.g. 30"
          error={errors.pagesRead}
          required
        />
        <FormField
          id="session-minutes"
          label="Minutes (optional)"
          type="number"
          value={minutes}
          onChange={(e) => {
            setMinutes(e.target.value);
            setErrors((prev) => { const n = { ...prev }; delete n.minutes; return n; });
          }}
          placeholder="e.g. 45"
          error={errors.minutes}
        />
        <FormField
          id="session-current-page"
          label="Current Page"
          type="number"
          value={newCurrentPage}
          onChange={(e) => {
            setNewCurrentPage(e.target.value);
            setErrors((prev) => { const n = { ...prev }; delete n.currentPage; return n; });
          }}
          placeholder={`e.g. ${currentPage}`}
          error={errors.currentPage}
        />
        <div className={clsx('flex items-center gap-3 pt-2')}>
          <Button type="submit" variant="primary" disabled={logSession.isPending}>
            {logSession.isPending ? 'Logging…' : 'Log Session'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={logSession.isPending}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}

LogSessionSheet.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  entryId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  currentPage: PropTypes.number,
  totalPages: PropTypes.number,
};

export default LogSessionSheet;
