import React, { forwardRef, useEffect, useRef } from "react";
import "./checkbox.css";

export type CheckboxVariant = "default" | "danger";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** `danger` for destructive selection (e.g. a "Remove" column). */
  variant?: CheckboxVariant;
  /** Partial selection — e.g. a select-all header when some rows are checked. */
  indeterminate?: boolean;
  /** Optional visible label. If omitted, pass `aria-label`. */
  label?: React.ReactNode;
}

const cx = (...p: Array<string | false | undefined>) => p.filter(Boolean).join(" ");

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { variant = "default", indeterminate = false, label, className, ...rest },
  ref
) {
  const innerRef = useRef<HTMLInputElement>(null);
  // Merge the forwarded ref with our own so we can set `indeterminate`.
  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = indeterminate;
  }, [indeterminate]);
  const setRefs = (node: HTMLInputElement | null) => {
    innerRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
  };

  return (
    <label className={cx("checkbox", variant === "danger" && "checkbox--danger", className)}>
      <input
        ref={setRefs}
        type="checkbox"
        className="checkbox__input"
        aria-checked={indeterminate ? "mixed" : undefined}
        {...rest}
      />
      <span className="checkbox__box" aria-hidden="true">
        <svg viewBox="0 0 16 16">
          <path d="M3.5 8.5 l3 3 7-7.5" />
        </svg>
      </span>
      {label != null && <span className="checkbox__label">{label}</span>}
    </label>
  );
});

export default Checkbox;
