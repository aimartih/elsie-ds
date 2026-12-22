import React, { useState, useRef, useEffect, useId } from "react";
import "./select.css";

export interface SelectOption {
  value: string;
  label: React.ReactNode;
  /** One-line helper text. Only shown in the "detailed" variant. */
  description?: React.ReactNode;
}

export interface SelectProps {
  // ...existing props...
  /** "detailed" shows a description under each option label. */
  variant?: "simple" | "detailed";
  options: SelectOption[];
  value?: string | null;
  onChange?: (value: string) => void;
  /** Visible field label. */
  label?: React.ReactNode;
  /** Shown on the trigger when nothing is selected. */
  placeholder?: string;
  /** Accessible name when there is no visible label. */
  "aria-label"?: string;
}

const Caret = () => (
  <svg
    className="select__caret"
    viewBox="0 0 60 60"
    fill="currentColor"
    aria-hidden="true"
  >
    <polygon points="3.6,16.7 56.5,16.7 30,46.7" />
  </svg>
);

export function Select({
  options,
  value = null,
  onChange,
  label,
  placeholder = "Select…",
  variant = "simple",
  ...rest
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const labelId = useId();
  const selected = options.find((o) => o.value === value) ?? null;

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  // When opening, highlight the selected option.
  useEffect(() => {
    if (open) setActive(Math.max(0, options.findIndex((o) => o.value === value)));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (i: number) => {
    const o = options[i];
    if (o) {
      onChange?.(o.value);
      setOpen(false);
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); setActive((a) => Math.min(options.length - 1, a + 1)); break;
      case "ArrowUp": e.preventDefault(); setActive((a) => Math.max(0, a - 1)); break;
      case "Home": e.preventDefault(); setActive(0); break;
      case "End": e.preventDefault(); setActive(options.length - 1); break;
      case "Enter":
      case " ": e.preventDefault(); choose(active); break;
      case "Escape": e.preventDefault(); setOpen(false); break;
    }
  };

  return (
    <div className={`select${variant === "detailed" ? " select--detailed" : ""}`} ref={rootRef}>
      {label != null && (
        <span className="select__label" id={labelId}>{label}</span>
      )}
      <div className="select__control">
        <button
          type="button"
          className="select__trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={label != null ? labelId : undefined}
          aria-label={rest["aria-label"]}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={onKey}
        >
          <Caret />
          <span className="select__value">{selected ? selected.label : placeholder}</span>
        </button>
        <ul
          className="select__menu"
          role="listbox"
          id={listId}
          hidden={!open}
          aria-labelledby={label != null ? labelId : undefined}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              data-active={i === active}
              className="select__option"
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
          {variant === "detailed" && o.description != null ? (
            <>
              <span className="select__option-label">{o.label}</span>
              <span className="select__option-desc">{o.description}</span>
            </>
          ) : (
            o.label
          )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Select;
