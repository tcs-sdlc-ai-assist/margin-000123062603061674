import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, PenLine } from 'lucide-react';
import { useSearchBooks } from '../api/books';
import { useAddBook } from '../api/library';
import BookSearchInput from '../components/books/BookSearchInput';
import BookSearchResults from '../components/books/BookSearchResults';
import ManualBookEntryForm from '../components/books/ManualBookEntryForm';
import Button from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';

function SearchPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showManualForm, setShowManualForm] = useState(false);

  const { data, isLoading } = useSearchBooks(searchTerm);
  const addBook = useAddBook();

  const results = data?.data || data?.results || (Array.isArray(data) ? data : []);

  const handleSearch = useCallback((q) => {
    setSearchTerm(q.trim());
  }, []);

  const handleAddBook = useCallback(
    (book) => {
      addBook.mutate(
        {
          title: book.title,
          author: book.author || book.authors?.join(', '),
          page_count: book.page_count,
          cover_url: book.cover_url || book.coverUrl,
          isbn: book.isbn,
          genres: book.genres,
        },
        {
          onSuccess: () => {
            addToast({ title: `"${book.title}" added to library`, variant: 'success' });
          },
          onError: () => {
            addToast({ title: 'Failed to add book', variant: 'error' });
          },
        }
      );
    },
    [addBook, addToast]
  );

  const handleManualSubmit = useCallback(
    (bookData) => {
      addBook.mutate(bookData, {
        onSuccess: () => {
          addToast({ title: `"${bookData.title}" added to library`, variant: 'success' });
          setShowManualForm(false);
          navigate('/library');
        },
        onError: () => {
          addToast({ title: 'Failed to add book', variant: 'error' });
        },
      });
    },
    [addBook, addToast, navigate]
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold text-foreground mb-2">Find a Book</h1>
      <p className="text-foreground-muted mb-6">
        Search by title, author, or ISBN to add books to your library.
      </p>

      <BookSearchInput
        value={query}
        onChange={setQuery}
        onSearch={handleSearch}
        className="mb-8"
      />

      {searchTerm && (
        <BookSearchResults
          results={results}
          isLoading={isLoading}
          onAdd={handleAddBook}
          className="mb-8"
        />
      )}

      <div className="border-t border-border pt-6">
        <button
          type="button"
          onClick={() => setShowManualForm((prev) => !prev)}
          className="flex items-center gap-2 text-sm text-lamp hover:text-primary-500 motion-safe:transition-colors font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded"
        >
          <PenLine size={16} aria-hidden="true" />
          Can&apos;t find your book? Add it manually
          {showManualForm ? (
            <ChevronUp size={16} aria-hidden="true" />
          ) : (
            <ChevronDown size={16} aria-hidden="true" />
          )}
        </button>

        {showManualForm && (
          <div className="mt-6 rounded-2xl bg-surface border border-border p-6">
            <h2 className="text-lg font-display font-semibold text-foreground mb-4">
              Add Book Manually
            </h2>
            <ManualBookEntryForm
              onSubmit={handleManualSubmit}
              isLoading={addBook.isPending}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchPage;
