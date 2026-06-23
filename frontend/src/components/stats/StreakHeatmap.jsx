import React, { useState, useMemo } from 'react';
import PropTypes from 'prop-types';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Map pages read to a warm amber intensity.
 * 0 pages = dark base, high pages = bright lamp.
 */
function getColor(pages, maxPages) {
  if (!pages || pages <= 0) return '#1a1714';
  const ratio = Math.min(pages / (maxPages || 1), 1);
  if (ratio < 0.25) return '#42260e';
  if (ratio < 0.5) return '#935c21';
  if (ratio < 0.75) return '#d88032';
  return '#f5c469';
}

function StreakHeatmap({ data }) {
  const [tooltip, setTooltip] = useState(null);

  const { grid, maxPages, totalDays, streak, monthPositions } = useMemo(() => {
    const lookup = {};
    let max = 0;
    let readingDays = 0;

    (data || []).forEach((d) => {
      lookup[d.date] = d.pages;
      if (d.pages > max) max = d.pages;
      if (d.pages > 0) readingDays++;
    });

    // Build 365-day grid starting from Jan 1 of the current year
    const year = new Date().getFullYear();
    const start = new Date(year, 0, 1);
    const cells = [];
    const monthCols = {};

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    for (let i = 0; i < 365; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().slice(0, 10);
      const dayOfWeek = d.getDay();
      const weekIndex = Math.floor(i / 7);
      const month = d.getMonth();
      const pages = lookup[dateStr] || 0;

      if (pages > 0) {
        tempStreak++;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      } else {
        tempStreak = 0;
      }

      if (!(month in monthCols)) {
        monthCols[month] = weekIndex;
      }

      cells.push({ dateStr, dayOfWeek, weekIndex, pages, month });
    }

    // Current streak = streak ending at today
    const today = new Date().toISOString().slice(0, 10);
    let cs = 0;
    for (let i = cells.length - 1; i >= 0; i--) {
      if (cells[i].dateStr > today) continue;
      if ((lookup[cells[i].dateStr] || 0) > 0) {
        cs++;
      } else {
        break;
      }
    }

    return {
      grid: cells,
      maxPages: max,
      totalDays: readingDays,
      streak: cs || longestStreak,
      monthPositions: monthCols,
    };
  }, [data]);

  const cellWidth = 4;
  const cellHeight = 16;
  const cellGap = 2;
  const totalWeeks = Math.ceil(grid.length / 7);
  const svgWidth = totalWeeks * (cellWidth + cellGap) + 40;
  const svgHeight = 7 * (cellHeight + cellGap) + 24;

  return (
    <div>
      <p className="sr-only">
        {streak} day streak, {totalDays} total reading days.
      </p>
      <div className="overflow-x-auto custom-scrollbar">
        <svg
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          role="img"
          aria-label={`Reading activity heatmap: ${streak} day streak, ${totalDays} total reading days`}
          className="block"
        >
          {/* Month labels */}
          {Object.entries(monthPositions).map(([month, weekIdx]) => (
            <text
              key={month}
              x={weekIdx * (cellWidth + cellGap)}
              y={12}
              fill="#9c9585"
              fontSize={10}
              fontFamily="Hanken Grotesk, sans-serif"
            >
              {MONTH_LABELS[Number(month)]}
            </text>
          ))}

          {/* Book-spine rectangles (vertical) */}
          {grid.map((cell) => (
            <rect
              key={cell.dateStr}
              x={cell.weekIndex * (cellWidth + cellGap)}
              y={cell.dayOfWeek * (cellHeight + cellGap) + 20}
              width={cellWidth}
              height={cellHeight}
              rx={1}
              fill={getColor(cell.pages, maxPages)}
              className="motion-safe:transition-colors motion-safe:duration-fast"
              onMouseEnter={(e) => {
                const rect = e.target.getBoundingClientRect();
                setTooltip({
                  x: rect.left + rect.width / 2,
                  y: rect.top - 8,
                  date: cell.dateStr,
                  pages: cell.pages,
                });
              }}
              onMouseLeave={() => setTooltip(null)}
            />
          ))}
        </svg>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs text-foreground shadow-md pointer-events-none"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: 'translate(-50%, -100%)',
          }}
          role="tooltip"
        >
          <span className="font-medium">{tooltip.date}</span>
          <span className="text-foreground-muted ml-2">{tooltip.pages} pages</span>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-3 mt-3 text-xs text-foreground-muted">
        <span>Less</span>
        {['#1a1714', '#42260e', '#935c21', '#d88032', '#f5c469'].map((color) => (
          <span
            key={color}
            className="inline-block w-3 h-3 rounded-sm"
            style={{ backgroundColor: color }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

StreakHeatmap.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string.isRequired,
      pages: PropTypes.number.isRequired,
    })
  ).isRequired,
};

export default StreakHeatmap;
