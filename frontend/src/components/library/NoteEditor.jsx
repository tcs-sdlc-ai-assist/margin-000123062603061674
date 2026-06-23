import React, { useState, useRef, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import Button from '../ui/Button';

function NoteEditor({ value = '', onChange, onSave }) {
  const [localValue, setLocalValue] = useState(value);
  const textareaRef = useRef(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const autoResize = useCallback(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  }, []);

  useEffect(() => {
    autoResize();
  }, [localValue, autoResize]);

  const handleChange = useCallback(
    (e) => {
      const next = e.target.value;
      setLocalValue(next);
      if (onChange) {
        onChange(next);
      }
    },
    [onChange]
  );

  const handleBlur = useCallback(() => {
    if (onSave && localValue !== value) {
      onSave(localValue);
    }
  }, [onSave, localValue, value]);

  const handleSave = useCallback(() => {
    if (onSave) {
      onSave(localValue);
    }
  }, [onSave, localValue]);

  const charCount = localValue.length;

  return (
    <div className="space-y-2">
      <textarea
        ref={textareaRef}
        value={localValue}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="Add a private note…"
        rows={3}
        className="w-full min-h-[72px] resize-none overflow-hidden text-sm"
        aria-label="Private note"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-foreground-muted">{charCount} characters</span>
        <Button variant="secondary" size="sm" onClick={handleSave}>
          Save
        </Button>
      </div>
    </div>
  );
}

NoteEditor.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  onSave: PropTypes.func,
};

export default NoteEditor;
