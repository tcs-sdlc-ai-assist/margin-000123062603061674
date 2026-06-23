import React from 'react';
import PropTypes from 'prop-types';
import { BookOpen, FileText, TrendingUp, Flame } from 'lucide-react';
import Card from '../ui/Card';

const kpiConfig = [
  { key: 'booksRead', label: 'Books Read', icon: BookOpen },
  { key: 'pagesRead', label: 'Pages Read', icon: FileText },
  { key: 'avgPagesPerDay', label: 'Avg Pages/Day', icon: TrendingUp },
  { key: 'currentStreak', label: 'Current Streak', icon: Flame },
];

function StatsOverview({ stats }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpiConfig.map(({ key, label, icon: Icon }) => {
        const value = stats?.[key] ?? 0;
        const suffix = key === 'currentStreak' ? ' days' : '';

        return (
          <Card key={key} hoverable className="flex flex-col items-center text-center gap-2 py-8">
            <div className="w-10 h-10 rounded-full bg-lamp/10 flex items-center justify-center mb-1">
              <Icon size={20} className="text-lamp" aria-hidden="true" />
            </div>
            <span className="text-3xl font-display font-bold text-lamp">
              {typeof value === 'number' ? value.toLocaleString() : value}
              {suffix}
            </span>
            <span className="text-sm text-foreground-muted">{label}</span>
          </Card>
        );
      })}
    </div>
  );
}

StatsOverview.propTypes = {
  stats: PropTypes.shape({
    booksRead: PropTypes.number,
    pagesRead: PropTypes.number,
    avgPagesPerDay: PropTypes.number,
    currentStreak: PropTypes.number,
  }),
};

export default StatsOverview;
