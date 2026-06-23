import React from 'react';
import PropTypes from 'prop-types';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

function BooksOverTimeChart({ data }) {
  const totalBooks = data.reduce((sum, d) => sum + (d.books || 0), 0);
  const months = data.length;

  return (
    <div>
      <p className="sr-only">
        You read {totalBooks} books over {months} months.
      </p>
      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <XAxis
              dataKey="month"
              tick={{ fill: '#9c9585', fontSize: 12 }}
              axisLine={{ stroke: '#2e2a22' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#9c9585', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1714',
                border: '1px solid #2e2a22',
                borderRadius: '8px',
                color: '#e8e0d4',
              }}
              cursor={{ fill: 'rgba(245, 196, 105, 0.05)' }}
            />
            <Legend
              wrapperStyle={{ color: '#9c9585', fontSize: 12 }}
            />
            <Bar
              dataKey="books"
              name="Books"
              fill="#f5c469"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="pages"
              name="Pages"
              fill="#d88032"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

BooksOverTimeChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      month: PropTypes.string.isRequired,
      books: PropTypes.number.isRequired,
      pages: PropTypes.number.isRequired,
    })
  ).isRequired,
};

export default BooksOverTimeChart;
