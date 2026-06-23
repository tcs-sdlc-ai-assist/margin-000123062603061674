import React from 'react';
import PropTypes from 'prop-types';
import { Pencil, Trash2, MoreVertical } from 'lucide-react';
import Card from '../ui/Card';
import StatusBadge from '../ui/StatusBadge';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '../ui/DropdownMenu';

function HighlightCard({ highlight, onEdit, onDelete }) {
  return (
    <Card className="border-l-4 border-l-lamp relative group">
      {/* Actions dropdown */}
      {(onEdit || onDelete) && (
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 focus-within:opacity-100 motion-safe:transition-opacity motion-safe:duration-fast">
          <DropdownMenu>
            <DropdownMenuTrigger className="text-foreground-muted hover:text-foreground">
              <MoreVertical size={18} aria-hidden="true" />
              <span className="sr-only">Highlight actions</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {onEdit && (
                <DropdownMenuItem onSelect={() => onEdit(highlight)}>
                  <Pencil size={16} aria-hidden="true" />
                  Edit
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem onSelect={() => onDelete(highlight)}>
                  <Trash2 size={16} className="text-error" aria-hidden="true" />
                  <span className="text-error">Delete</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* Quote text */}
      <blockquote className="font-literary italic text-foreground leading-relaxed pr-8">
        &ldquo;{highlight.text}&rdquo;
      </blockquote>

      {/* Page badge */}
      {highlight.page != null && (
        <div className="mt-3">
          <StatusBadge variant="neutral">p. {highlight.page}</StatusBadge>
        </div>
      )}
    </Card>
  );
}

HighlightCard.propTypes = {
  highlight: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    text: PropTypes.string.isRequired,
    page: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
};

export default HighlightCard;
