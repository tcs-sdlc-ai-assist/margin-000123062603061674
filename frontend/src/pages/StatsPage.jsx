import React from 'react';
import { BarChart3 } from 'lucide-react';
import { useStats } from '../api/stats';
import Card from '../components/ui/Card';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import StatsOverview from '../components/stats/StatsOverview';
import BooksOverTimeChart from '../components/stats/BooksOverTimeChart';
import GenreDistributionChart from '../components/stats/GenreDistributionChart';
import RatingsHistogram from '../components/stats/RatingsHistogram';
import StreakHeatmap from '../components/stats/StreakHeatmap';

function StatsPageSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}

function StatsPage() {
  const { data: stats, isLoading, isError, error } = useStats();

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-8">Reading Stats</h1>
        <StatsPageSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-8">Reading Stats</h1>
        <EmptyState
          icon={BarChart3}
          title="Failed to load stats"
          description={error?.message || 'Something went wrong. Please try again.'}
        />
      </div>
    );
  }

  const hasData = stats && (stats.booksRead > 0 || stats.pagesRead > 0);

  if (!hasData) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-display font-bold text-foreground mb-8">Reading Stats</h1>
        <EmptyState
          icon={BarChart3}
          title="No reading data yet"
          description="Start logging your reading to see stats and charts here."
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold text-foreground mb-8">Reading Stats</h1>

      <div className="flex flex-col gap-8">
        {/* KPI cards */}
        <StatsOverview stats={stats} />

        {/* Charts grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {stats.booksOverTime && stats.booksOverTime.length > 0 && (
            <Card>
              <h2 className="text-lg font-display font-semibold text-foreground mb-4">
                Books Over Time
              </h2>
              <BooksOverTimeChart data={stats.booksOverTime} />
            </Card>
          )}

          {stats.genreDistribution && stats.genreDistribution.length > 0 && (
            <Card>
              <h2 className="text-lg font-display font-semibold text-foreground mb-4">
                Genre Distribution
              </h2>
              <GenreDistributionChart data={stats.genreDistribution} />
            </Card>
          )}

          {stats.ratingsHistogram && stats.ratingsHistogram.length > 0 && (
            <Card>
              <h2 className="text-lg font-display font-semibold text-foreground mb-4">
                Ratings Distribution
              </h2>
              <RatingsHistogram data={stats.ratingsHistogram} />
            </Card>
          )}

          {stats.streakData && stats.streakData.length > 0 && (
            <Card className="lg:col-span-2">
              <h2 className="text-lg font-display font-semibold text-foreground mb-4">
                Reading Activity
              </h2>
              <StreakHeatmap data={stats.streakData} />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default StatsPage;
