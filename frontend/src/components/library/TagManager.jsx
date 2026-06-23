import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';
import clsx from 'clsx';
import StatusBadge from '../ui/StatusBadge';

const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 32;

function TagManager({ tags = [], onChange }) {
  const [input, setInput] = useState('');
  const [warning, setWarning] = useState('');

  const addTag = useCallback(
    (raw) => {
      const value = raw.trim().toLowerCase();
      if (!value) return;

      if (value.length > MAX_TAG_LENGTH) {
        setWarning(`Tag must be ${MAX_TAG_LENGTH} characters or fewer.`);
        return;
      }
      if (tags.includes(value)) {
        setWarning('Tag already exists.');
        return;
      }
      if (tags.length >= MAX_TAGS) {
        setWarning(`Maximum of ${MAX_TAGS} tags reached.`);
        return;
      }

      setWarning('');
      onChange([...tags, value]);
      setInput('');
    },
    [tags, onChange]
  );

  const removeTag = useCallback(
    (tagToRemove) => {
      onChange(tags.filter((t) => t !== tagToRemove));
      setWarning('');
    },
    [tags, onChange]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addTag(input);
      }
      if (e.key === 'Backspace' && input === '' && tags.length > 0) {
        removeTag(tags[tags.length - 1]);
      }
    },
    [input, addTag, removeTag, tags]
  );

  return (
    <div className="space-y-2">
      {/* Tag pills */}
      <div className="flex flex-wrap gap-2" role="list" aria-label="Tags">
        {tags.map((tag) => (
          <StatusBadge key={tag} variant="neutral" className="gap-1 pr-1" role="listitem">
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className={clsx(
                'inline-flex items-center justify-center rounded-full p-0.5 ml-0.5',
                'text-foreground-muted hover:text-foreground hover:bg-surface',
                'motion-safe:transition-colors motion-safe:duration-fast',
                'min-w-[20px] min-h-[20px]'
              )}
              aria-label={`Remove tag ${tag}`}
            >
              <X size={12} aria-hidden="true" />
            </button>
          </StatusBadge>
        ))}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (warning) setWarning('');
          }}
          onKeyDown={handleKeyDown}
          placeholder={tags.length >= MAX_TAGS ? 'Max tags reached' : 'Add a tag…'}
          disabled={tags.length >= MAX_TAGS}
          maxLength={MAX_TAG_LENGTH}
          className="flex-1 min-h-[36px] text-sm"
          aria-label="Add tag"
        />
      </div>

      {/* Warning */}
      {warning && (
        <p role="alert" className="text-xs text-warning">
          {warning}
        </p>
      )}

      {/* Count */}
      <p className="text-xs text-foreground-muted">
        {tags.length} / {MAX_TAGS} tags
      </p>
    </div>
  );
}

TagManager.propTypes = {
  tags: PropTypes.arrayOf(PropTypes.string),
  onChange: PropTypes.func.isRequired,
};

export default TagManager;
