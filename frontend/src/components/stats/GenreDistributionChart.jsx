import React from 'react';
import PropTypes from 'prop-types';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';

const WARM_PALETTE = [
  '#f5c469',
  '#d88032',
  '#a75022',
  '#eabd84',
  '#f0ad3e',
  '#b57322',
  '#935c21',
  '#fbe9bf',
  '#c96827',
  '#794c20',
];

function GenreDistributionChart({ data }) {
  const total = data.reduce((sum, d) => sum + (d.count || 0), 0);
  const sorted = [...data].sort((a, b) => b.count - a.count);
  const topGenre = sorted[0];
  const topPct = total > 0 ? Math.round((topGenre.count / total) * 100) : 0;

  return (
    <div>
      <p className="sr-only">
        Top genre: {topGenre?.genre || 'N/A'} ({topPct}%).
      </p>
      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="genre"
              cx="50%"
              cy="50%"
              outerRadius={90}
              innerRadius={50}
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.genre}
                  fill={WARM_PALETTE[index % WARM_PALETTE.length]}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1714',
                border: '1px solid #2e2a22',
                borderRadius: '8px',
                color: '#e8e0d4',
              }}
              formatter={(value, name) => [
                `${value} (${total > 0 ? Math.round((value / total) * 100) : 0}%)`,
                name,
              ]}
            />
            <Legend
              wrapperStyle={{ color: '#9c9585', fontSize: 12 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

GenreDistributionChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      genre: PropTypes.string.isRequired,
      count: PropTypes.number.isRequired,
    })
  ).isRequired,
};

export default GenreDistributionChart;
