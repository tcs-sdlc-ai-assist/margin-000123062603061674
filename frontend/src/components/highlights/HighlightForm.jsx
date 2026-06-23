import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import Button from '../ui/Button';
import FormField from '../ui/FormField';

function HighlightForm({ initialData, onSubmit, onCancel }) {
  const isEdit = !!initialData;
  const [text, setText] = useState(initialData?.text ?? '');
  const [page, setPage] = useState(initialData?.page ?? '');
  const [error, setError] = useState('');

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const trimmed = text.trim();
      if (trimmed.length < 1) {
        setError('Quote text is required.');
        return;
      }
      setError('');
      const payload = { text: trimmed };
      if (page !== '' && page != null) {
        payload.page = Number(page);
      }
      onSubmit(payload);
    },
    [text, page, onSubmit]
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Quote textarea */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="highlight-text" className="text-sm font-medium text-foreground">
          Quote <span className="text-error ml-0.5" aria-hidden="true">*</span>
        </label>
        <textarea
          id="highlight-text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          placeholder="Enter a highlight or quote…"
          required
          aria-required="true"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'highlight-text-error' : undefined}
          rows={4}
          className="min-h-[88px] resize-y font-literary italic"
        />
        {error && (
          <p id="highlight-text-error" role="alert" className="text-sm text-error mt-0.5">
            {error}
          </p>
        )}
      </div>

      {/* Page number */}
      <FormField
        id="highlight-page"
        label="Page number"
        type="number"
        value={page}
        onChange={(e) => setPage(e.target.value)}
        placeholder="Optional"
      />

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" size="sm">
          {isEdit ? 'Save Changes' : 'Add Highlight'}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

HighlightForm.propTypes = {
  initialData: PropTypes.shape({
    text: PropTypes.string,
    page: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }),
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func,
};

export default HighlightForm;
