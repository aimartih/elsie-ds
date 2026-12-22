import React from "react";
import "./tooltip.css";

export interface TooltipField {
  label: React.ReactNode;
  value: React.ReactNode;
}

export interface TooltipLegendItem {
  /** A token reference, e.g. "var(--color-violet-500)". Never a raw hex. */
  color: string;
  label: React.ReactNode;
  value?: React.ReactNode;
}

export interface TooltipProps {
  /** Heading above the rule. */
  title?: React.ReactNode;
  /** A token reference for a round swatch beside the title. */
  titleSwatch?: string;
  /** Body copy. */
  children?: React.ReactNode;
  /** Label / value rows. */
  fields?: TooltipField[];
  /** Colour-keyed rows; their values align with `fields` values. */
  legend?: TooltipLegendItem[];
  /**
   * "label" is one short centred string — the default, and the simplest form.
   * "body" is a left-aligned paragraph. A title, fields or a legend always
   * render as a panel, whichever is set.
   */
  variant?: "label" | "body";
  /** Where the tooltip sits relative to its target. Default "top". */
  placement?: "top" | "bottom";
  id?: string;
}

const cx = (...p: Array<string | false | undefined>) => p.filter(Boolean).join(" ");

export function Tooltip({
  title,
  titleSwatch,
  children,
  fields,
  legend,
  variant = "label",
  placement = "top",
  id,
}: TooltipProps) {
  const hasRows = (fields && fields.length > 0) || (legend && legend.length > 0);
  // Structure always wins: a titled or tabulated tooltip is never a centred label.
  const asLabel = variant === "label" && title == null && !hasRows;
  return (
    <div
      className={cx("tooltip", `tooltip--${placement}`, asLabel && "tooltip--label")}
      role="tooltip"
      id={id}
    >
      {title != null && (
        <div className="tooltip__title">
          {titleSwatch && (
            <span
              className="tooltip__swatch tooltip__swatch--dot"
              style={{ ["--tooltip-swatch-color" as string]: titleSwatch }}
              aria-hidden="true"
            />
          )}
          {title}
        </div>
      )}
      {children != null && <p className="tooltip__body">{children}</p>}
      {hasRows && (
        <dl className="tooltip__rows">
          {fields?.map((f, i) => (
            <React.Fragment key={`f${i}`}>
              <dt className="tooltip__label">{f.label}</dt>
              <dd className="tooltip__value">{f.value}</dd>
            </React.Fragment>
          ))}
          {fields?.length && legend?.length ? <span className="tooltip__sep" /> : null}
          {legend?.map((l, i) => (
            <React.Fragment key={`l${i}`}>
              <span
                className="tooltip__swatch"
                style={{ ["--tooltip-swatch-color" as string]: l.color }}
                aria-hidden="true"
              />
              <dt className="tooltip__legend-label">{l.label}</dt>
              <dd className="tooltip__legend-value">{l.value}</dd>
            </React.Fragment>
          ))}
        </dl>
      )}
    </div>
  );
}

export default Tooltip;
