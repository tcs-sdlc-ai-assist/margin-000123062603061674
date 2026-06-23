import React from 'react';
import PropTypes from 'prop-types';
import { BookOpen, FileText, Star, Flame, Quote, Award } from 'lucide-react';
import Card from '../ui/Card';

const statCards = [
  { key: 'booksRead', label: 'Books Read', icon: BookOpen },
  { key: 'pagesRead', label: 'Pages Read', icon: FileText },
  { key: 'longestStreak', label: 'Longest Streak', icon: Flame, suffix: ' days' },
];

function YearInReviewSummary({ data }) {
  const topGenres = data?.topGenres || [];
  const longestBook = data?.longestBook;
  const favoriteQuote = data?.favoriteQuote;

  return (
    <div className="flex flex-col gap-8">
      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map(({ key, label, icon: Icon, suffix }) => (
          <Card key={key} className="flex flex-col items-center text-center gap-2 py-8">
            <div className="w-10 h-10 rounded-full bg-lamp/10 flex items-center justify-center">
              <Icon size={20} className="text-lamp" aria-hidden="true" />
            </div>
            <span className="text-3xl font-display font-bold text-lamp">
              {(data?.[key] ?? 0).toLocaleString()}{suffix || ''}
            </span>
            <span className="text-sm text-foreground-muted">{label}</span>
          </Card>
        ))}
      </div>

      {/* Top genres */}
      {topGenres.length > 0 && (
        <Card className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Award size={20} className="text-lamp" aria-hidden="true" />
            <h3 className="text-lg font-display font-semibold text-foreground">Top Genres</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {topGenres.map((genre, i) => (
              <span
                key={typeof genre === 'string' ? genre : genre.genre}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                style={{
                  backgroundColor: i === 0 ? 'rgba(245, 196, 105, 0.15)' : 'rgba(46, 42, 34, 0.6)',
                  color: i === 0 ? '#f5c469' : '#9c9585',
                }}
              >
                {typeof genre === 'string' ? genre : genre.genre}
              </span>
            ))}
          </div>
        </Card>
      )}

      {/* Longest book */}
      {longestBook && (
        <Card className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Star size={20} className="text-lamp" aria-hidden="true" />
            <h3 className="text-lg font-display font-semibold text-foreground">Longest Book</h3>
          </div>
          <p className="text-foreground">
            <span className="font-semibold">{longestBook.title}</span>
            {longestBook.pages && (
              <span className="text-foreground-muted ml-2">— {longestBook.pages} pages</span>
            )}
          </p>
        </Card>
      )}

      {/* Favorite quote */}
      {favoriteQuote && (
        <Card className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Quote size={20} className="text-lamp" aria-hidden="true" />
            <h3 className="text-lg font-display font-semibold text-foreground">Favorite Quote</h3>
          </div>
          <blockquote className="border-l-2 border-lamp/40 pl-4 italic text-foreground-muted font-literary">
            &ldquo;{favoriteQuote.text}&rdquo;
            {favoriteQuote.book && (
              <footer className="mt-1 text-sm not-italic text-foreground-muted">
                — {favoriteQuote.book}
              </footer>
            )}
          </blockquote>
        </Card>
      )}
    </div>
  );
}

YearInReviewSummary.propTypes = {
  data: PropTypes.shape({
    booksRead: PropTypes.number,
    pagesRead: PropTypes.number,
    longestStreak: PropTypes.number,
    topGenres: PropTypes.array,
    longestBook: PropTypes.shape({
      title: PropTypes.string,
      pages: PropTypes.number,
    }),
    favoriteQuote: PropTypes.shape({
      text: PropTypes.string,
      book: PropTypes.string,
    }),
  }).isRequired,
};

export default YearInReviewSummary;
