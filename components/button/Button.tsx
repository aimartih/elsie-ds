import React, { forwardRef } from "react";
import "./button.css";

export type ButtonVariant = "primary" | "secondary" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual intent. Closed set — extend via a new variant + the design-system owner. */
  variant?: ButtonVariant;
  /** Size. `md` is the default. */
  size?: ButtonSize;
  /** Shows a spinner, hides the label, and blocks interaction. */
  loading?: boolean;
  /** Optional icon before the label. */
  leadingIcon?: React.ReactNode;
  /** Optional icon after the label. */
  trailingIcon?: React.ReactNode;
}

const cx = (...parts: Array<string | false | undefined>) =>
  parts.filter(Boolean).join(" ");

/**
 * Button — consumes design tokens only (see button.contract.yaml).
 * Color/shape/type come from CSS custom properties; never style inline.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    disabled,
    leadingIcon,
    trailingIcon,
    type = "button",
    className,
    children,
    ...rest
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        "btn",
        `btn--${variant}`,
        `btn--${size}`,
        loading && "is-loading",
        className
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </button>
  );
});

export default Button;
