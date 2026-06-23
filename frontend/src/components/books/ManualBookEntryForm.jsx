import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import FormField from '../ui/FormField';
import Button from '../ui/Button';

const INITIAL_STATE = {
  title: '',
  author: '',
  page_count: '',
  genres: '',
  cover_url: '',
};

function ManualBookEntryForm({ onSubmit, isLoading = false, className }) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});

  const handleChange = useCallback((field) => (e) => {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const validate = useCallback(() => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.author.trim()) errs.author = 'Author is required';
    const pageNum = Number(form.page_count);
    if (!form.page_count || isNaN(pageNum) || pageNum < 1) {
      errs.page_count = 'Enter a valid page count';
    }
    return errs;
  }, [form]);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      const errs = validate();
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }

      const bookData = {
        title: form.title.trim(),
        author: form.author.trim(),
        page_count: Number(form.page_count),
        genres: form.genres
          .split(',')
          .map((g) => g.trim())
          .filter(Boolean),
        cover_url: form.cover_url.trim() || undefined,
      };

      onSubmit(bookData);
    },
    [form, validate, onSubmit]
  );

  const handleReset = useCallback(() => {
    setForm(INITIAL_STATE);
    setErrors({});
  }, []);

  return (
    <form onSubmit={handleSubmit} className={className} noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          id="manual-title"
          label="Title"
          value={form.title}
          onChange={handleChange('title')}
          placeholder="e.g. The Great Gatsby"
          error={errors.title}
          required
        />
        <FormField
          id="manual-author"
          label="Author"
          value={form.author}
          onChange={handleChange('author')}
          placeholder="e.g. F. Scott Fitzgerald"
          error={errors.author}
          required
        />
        <FormField
          id="manual-page-count"
          label="Page Count"
          type="number"
          value={form.page_count}
          onChange={handleChange('page_count')}
          placeholder="e.g. 218"
          error={errors.page_count}
          required
        />
        <FormField
          id="manual-genres"
          label="Genres"
          value={form.genres}
          onChange={handleChange('genres')}
          placeholder="Fiction, Classic, Drama"
        />
        <FormField
          id="manual-cover-url"
          label="Cover Image URL"
          value={form.cover_url}
          onChange={handleChange('cover_url')}
          placeholder="https://example.com/cover.jpg"
          className="sm:col-span-2"
        />
      </div>
      <div className="flex items-center gap-3 mt-6">
        <Button type="submit" variant="primary" disabled={isLoading}>
          {isLoading ? 'Adding…' : 'Add Book'}
        </Button>
        <Button type="button" variant="ghost" onClick={handleReset} disabled={isLoading}>
          Reset
        </Button>
      </div>
    </form>
  );
}

ManualBookEntryForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
  className: PropTypes.string,
};

export default ManualBookEntryForm;
