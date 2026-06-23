import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookX } from 'lucide-react';
import { useLibrary } from '../api/library';
import BookDetailView from '../components/library/BookDetailView';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';

function BookDetailPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-6">
        <Skeleton className="w-40 md:w-48 aspect-[2/3] rounded-xl" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-5 w-40" />
          <div className="flex items-center gap-4">
            <Skeleton className="w-24 h-24 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-11 w-48" />
            <Skeleton className="h-11 w-36" />
          </div>
        </div>
      </div>
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

function BookDetailPage() {
  const { entryId } = useParams();
  const navigate = useNavigate();

  // Fetch the specific entry by filtering the library
  const { data, isLoading, isError } = useLibrary(
    {},
    { select: (result) => {
      const items = result?.data || result?.items || (Array.isArray(result) ? result : []);
      return items.find((item) => String(item.id) === String(entryId)) || null;
    }}
  );

  const entry = data;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate('/library')}
        className="mb-6"
      >
        <ArrowLeft size={16} aria-hidden="true" className="mr-2" />
        Back to Library
      </Button>

      {isLoading ? (
        <BookDetailPageSkeleton />
      ) : isError ? (
        <EmptyState
          icon={BookX}
          title="Something went wrong"
          description="We couldn't load this book. Please try again."
          actionLabel="Go to Library"
          onAction={() => navigate('/library')}
        />
      ) : !entry ? (
        <EmptyState
          icon={BookX}
          title="Book not found"
          description="This book doesn't exist in your library or may have been removed."
          actionLabel="Go to Library"
          onAction={() => navigate('/library')}
        />
      ) : (
        <BookDetailView entry={entry} />
      )}
    </div>
  );
}

export default BookDetailPage;
