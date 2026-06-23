import React from 'react';
import PropTypes from 'prop-types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

function RatingsHistogram({ data }) {
  const total = data.reduce((sum, d) => sum + (d.count || 0), 0);
  const maxEntry = data.reduce(
    (best, d) => (d.count > best.count ? d : best),
    { rating: 0, count: 0 }
  );

  return (
    <div>
      <p className="sr-only">
        Rating distribution: {total} total ratings. Most common: {maxEntry.rating} stars
        with {maxEntry.count} books.
      </p>
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
          >
            <XAxis
              type="number"
              tick={{ fill: '#9c9585', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <YAxis
              type="category"
              dataKey="rating"
              tick={{ fill: '#9c9585', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}★`}
              width={40}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1714',
                border: '1px solid #2e2a22',
                borderRadius: '8px',
                color: '#e8e0d4',
              }}
              formatter={(value) => [`${value} books`, 'Count']}
              cursor={{ fill: 'rgba(245, 196, 105, 0.05)' }}
            />
            <Bar
              dataKey="count"
              fill="#f5c469"
              radius={[0, 4, 4, 0]}
              barSize={20}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

RatingsHistogram.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      rating: PropTypes.number.isRequired,
      count: PropTypes.number.isRequired,
    })
  ).isRequired,
};

export default RatingsHistogram;
