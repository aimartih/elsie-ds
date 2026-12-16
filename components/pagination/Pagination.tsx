import React from "react";
import "./pagination.css";

export interface PaginationProps {
  /** 1-based current page. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Pages shown either side of the current page before collapsing to an ellipsis. */
  siblingCount?: number;
}

type Item = number | "ellipsis";

/** Double-chevron used for jump-to-first / jump-to-last. */
const JumpIcon = () => (
  <svg viewBox="0 0 11 10" fill="currentColor" aria-hidden="true">
    <path d="M5 1.175L8.71159 5L5 8.825L6.14825 10L11 5L6.14825 0L5 1.175Z" />
    <path d="M0 1.175L3.71159 5L0 8.825L1.14825 10L6 5L1.14825 0L0 1.175Z" />
  </svg>
);

/** Single chevron used for prev / next step. */
const StepIcon = () => (
  <svg viewBox="0 0 6 10" fill="currentColor" aria-hidden="true">
    <path d="M0 1.175L3.71159 5L0 8.825L1.14825 10L6 5L1.14825 0L0 1.175Z" />
  </svg>
);

/** Builds the visible page list with ellipses. */
function buildRange(page: number, pageCount: number, siblingCount: number): Item[] {
  const total = pageCount;
  const first = 1;
  const last = total;
  // How many slots we show: first + last + current + 2*siblings + 2 ellipses
  const window = siblingCount * 2 + 5;
  if (total <= window) return Array.from({ length: total }, (_, i) => i + 1);

  const left = Math.max(page - siblingCount, first);
  const right = Math.min(page + siblingCount, last);
  const showLeftDots = left > first + 1;
  const showRightDots = right < last - 1;

  const items: Item[] = [first];
  if (showLeftDots) items.push("ellipsis");
  for (let p = showLeftDots ? left : first + 1; p <= (showRightDots ? right : last - 1); p++) {
    items.push(p);
  }
  if (showRightDots) items.push("ellipsis");
  items.push(last);
  return items;
}

export function Pagination({ page, pageCount, onPageChange, siblingCount = 2 }: PaginationProps) {
  const items = buildRange(page, pageCount, siblingCount);
  const go = (p: number) => p >= 1 && p <= pageCount && p !== page && onPageChange(p);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="pagination__item pagination__jump pagination__jump--first"
        onClick={() => go(1)}
        disabled={page <= 1}
        aria-label="First page"
      >
        <JumpIcon />
      </button>

      <button
        type="button"
        className="pagination__item pagination__step pagination__step--prev"
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <StepIcon />
      </button>

      {items.map((it, i) =>
        it === "ellipsis" ? (
          <span key={`e${i}`} className="pagination__ellipsis" aria-hidden="true">
            &hellip;
          </span>
        ) : (
          <button
            key={it}
            type="button"
            className="pagination__item"
            aria-current={it === page ? "page" : undefined}
            aria-label={`Page ${it}`}
            onClick={() => go(it)}
          >
            {it}
          </button>
        )
      )}

      <button
        type="button"
        className="pagination__item pagination__step pagination__step--next"
        onClick={() => go(page + 1)}
        disabled={page >= pageCount}
        aria-label="Next page"
      >
        <StepIcon />
      </button>

      <button
        type="button"
        className="pagination__item pagination__jump pagination__jump--last"
        onClick={() => go(pageCount)}
        disabled={page >= pageCount}
        aria-label="Last page"
      >
        <JumpIcon />
      </button>
    </nav>
  );
}

export default Pagination;
