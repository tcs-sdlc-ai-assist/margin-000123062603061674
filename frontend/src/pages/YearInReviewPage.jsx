import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { useYearInReview } from '../api/yearInReview';
import Select from '../components/ui/Select';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import YearInReviewSummary from '../components/yearInReview/YearInReviewSummary';

function YearInReviewSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-24 rounded-2xl" />
      <Skeleton className="h-24 rounded-2xl" />
    </div>
  );
}

function buildYearOptions() {
  const currentYear = new Date().getFullYear();
  const options = [];
  for (let y = currentYear; y >= currentYear - 5; y--) {
    options.push({ value: String(y), label: String(y) });
  }
  return options;
}

function YearInReviewPage() {
  const { year } = useParams();
  const navigate = useNavigate();
  const selectedYear = Number(year) || new Date().getFullYear();
  const { data, isLoading, isError, error } = useYearInReview(selectedYear);
  const yearOptions = buildYearOptions();

  function handleYearChange(e) {
    navigate(`/year-in-review/${e.target.value}`);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <h1 className="text-3xl font-display font-bold text-foreground">
          Year in Review — {selectedYear}
        </h1>
        <div className="w-32">
          <Select
            id="year-selector"
            label="Year"
            value={String(selectedYear)}
            onChange={handleYearChange}
            options={yearOptions}
          />
        </div>
      </div>

      {isLoading && <YearInReviewSkeleton />}

      {isError && (
        <EmptyState
          icon={BookOpen}
          title="Failed to load review"
          description={error?.message || 'Something went wrong. Please try again.'}
        />
      )}

      {!isLoading && !isError && !data && (
        <EmptyState
          icon={BookOpen}
          title="No data for this year"
          description={`We don't have reading data for ${selectedYear} yet. Start reading and check back!`}
        />
      )}

      {!isLoading && !isError && data && (
        <YearInReviewSummary data={data} />
      )}
    </div>
  );
}

export default YearInReviewPage;
