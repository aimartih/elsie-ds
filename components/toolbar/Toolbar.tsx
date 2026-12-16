import React, { useState, useRef, useEffect, useId } from "react";
import "./toolbar.css";

export interface SelectAllAction {
  label: React.ReactNode;
  /** True when every item is selected — reflected as aria-pressed. */
  pressed: boolean;
  onToggle: () => void;
}

export interface TableToolbarProps {
  /** Fires as the filter text changes. */
  onFilter?: (value: string) => void;
  filterPlaceholder?: string;
  /** Accessible name shared by the filter trigger and input. */
  filterLabel?: string;
  /** Optional bulk select-all action (e.g. "Select All Samples (100)"). */
  selectAll?: SelectAllAction;
}

const FilterIcon = () => (
  <svg width="18" height="15" viewBox="0 0 18 15" fill="currentColor" aria-hidden="true">
    <rect width="17.939" height="3" rx="1" />
    <rect x="2.98926" y="6" width="11.9593" height="3" rx="1" />
    <rect x="5.97949" y="12" width="5.97966" height="3" rx="1" />
  </svg>
);

export function TableToolbar({
  onFilter,
  filterPlaceholder = "Filter…",
  filterLabel = "Filter",
  selectAll,
}: TableToolbarProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  // Disclosure: move focus to the input when it is revealed.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  return (
    <div className="tbar">
      <button
        type="button"
        className="tbar__filter"
        aria-label={filterLabel}
        aria-expanded={open}
        aria-controls={inputId}
        onClick={() => setOpen((o) => !o)}
      >
        <FilterIcon />
      </button>

      <input
        ref={inputRef}
        id={inputId}
        className="tbar__input"
        type="search"
        placeholder={filterPlaceholder}
        aria-label={filterLabel}
        hidden={!open}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          onFilter?.(e.target.value);
        }}
      />

      {selectAll && (
        <div className="tbar__scopes">
          <button
            type="button"
            className="tbar__scope"
            aria-pressed={selectAll.pressed}
            onClick={selectAll.onToggle}
          >
            {selectAll.label}
          </button>
        </div>
      )}
    </div>
  );
}

export default TableToolbar;
