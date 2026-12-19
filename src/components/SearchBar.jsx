import { useState, useRef, useEffect } from 'react';

export default function SearchBar({
  placeholder = 'Search guides...',
  onChange,
  onSearch,
  value: controlledValue,
}) {
  // Keep local value responsive immediately with 0ms delay
  const [localValue, setLocalValue] = useState(controlledValue !== undefined ? controlledValue : '');
  const inputRef = useRef(null);

  // Sync when parent changes controlledValue externally (e.g. clicking popular pills or resetting filters)
  useEffect(() => {
    if (controlledValue !== undefined && controlledValue !== localValue) {
      setLocalValue(controlledValue);
    }
  }, [controlledValue]);

  function handleChange(e) {
    const val = e.target.value;
    // 1. Immediately update text field so typing has zero lag
    setLocalValue(val);
    // 2. Immediately trigger filter search (client-side search across guides/symptoms takes < 1ms)
    onChange?.(val);
  }

  function handleClear() {
    setLocalValue('');
    onChange?.('');
    inputRef.current?.focus();
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSearch?.(localValue);
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <span className="search-bar-icon" aria-hidden="true">🔍</span>
      <label htmlFor="search-input" className="sr-only" style={{
        position: 'absolute',
        width: '1px',
        height: '1px',
        padding: '0',
        margin: '-1px',
        overflow: 'hidden',
        clip: 'rect(0, 0, 0, 0)',
        border: '0'
      }}>
        Search
      </label>
      <input
        ref={inputRef}
        id="search-input"
        type="search"
        className="search-bar-input"
        placeholder={placeholder}
        value={localValue}
        onChange={handleChange}
        autoComplete="off"
        spellCheck="false"
      />
      {localValue && (
        <button
          type="button"
          className="search-bar-clear"
          onClick={handleClear}
          aria-label="Clear search query"
        >
          ✕
        </button>
      )}
    </form>
  );
}
