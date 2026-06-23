import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { VirtuosoGrid } from 'react-virtuoso';
import BookCard from './BookCard';

const gridComponents = {
  List: React.forwardRef(function ListContainer(props, ref) {
    return (
      <div
        ref={ref}
        {...props}
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
      />
    );
  }),
  Item: function ItemContainer(props) {
    return <div {...props} />;
  },
};

function CoverGrid({ items, onBookClick, className }) {
  const totalCount = useMemo(() => (items ? items.length : 0), [items]);

  if (!items || items.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      <VirtuosoGrid
        totalCount={totalCount}
        components={gridComponents}
        useWindowScroll
        itemContent={(index) => {
          const item = items[index];
          if (!item) return null;
          return (
            <BookCard
              item={item}
              onClick={() => onBookClick && onBookClick(item)}
            />
          );
        }}
      />
    </div>
  );
}

CoverGrid.propTypes = {
  items: PropTypes.arrayOf(PropTypes.object),
  onBookClick: PropTypes.func,
  className: PropTypes.string,
};

export default CoverGrid;
