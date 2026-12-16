import React from "react";
import { Checkbox } from "../checkbox/Checkbox";
import "./table.css";

export interface Column<Row> {
  key: string;
  header: React.ReactNode;
  align?: "start" | "end";
  /** Extra class on each body cell — e.g. "table__col--status" for a fill cell. */
  cellClassName?: string;
  /** Custom cell renderer; defaults to `row[key]`. */
  render?: (row: Row) => React.ReactNode;
}

const cx = (...p: Array<string | false | undefined>) => p.filter(Boolean).join(" ") || undefined;

export interface TableProps<Row> {
  columns: Column<Row>[];
  data: Row[];
  getRowId: (row: Row) => string;
  selectable?: boolean;
  selectedIds?: string[];
  onToggleRow?: (id: string) => void;
  onToggleAll?: (nextAllSelected: boolean) => void;
  /** `danger` when selecting a row marks it for a destructive action (Remove). */
  selectionVariant?: "default" | "danger";
  /** Accessible label for the select-all header checkbox. */
  selectAllLabel?: React.ReactNode;
  /** Shown when `data` is empty. */
  emptyState?: React.ReactNode;
}

export function Table<Row>({
  columns,
  data,
  getRowId,
  selectable = false,
  selectedIds = [],
  onToggleRow,
  onToggleAll,
  selectionVariant = "default",
  selectAllLabel = "Select all",
  emptyState = "No rows",
}: TableProps<Row>) {
  const selected = new Set(selectedIds);
  const allSelected = data.length > 0 && data.every((r) => selected.has(getRowId(r)));
  const someSelected = data.some((r) => selected.has(getRowId(r)));

  return (
    <table className="table">
      <thead>
        <tr>
          {selectable && (
            <th scope="col" className="table__col--select">
              <span className="th-inner">
                <Checkbox
                  variant={selectionVariant}
                  checked={allSelected}
                  indeterminate={someSelected && !allSelected}
                  onChange={() => onToggleAll?.(!allSelected)}
                  label={typeof selectAllLabel === "string" ? selectAllLabel : undefined}
                  aria-label={typeof selectAllLabel === "string" ? undefined : "Select all"}
                />
              </span>
            </th>
          )}
          {columns.map((c) => (
            <th
              key={c.key}
              scope="col"
              className={c.align === "end" ? "table__col--num" : undefined}
            >
              <span className="th-inner">{c.header}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.length === 0 ? (
          <tr>
            <td colSpan={columns.length + (selectable ? 1 : 0)}>{emptyState}</td>
          </tr>
        ) : (
          data.map((row) => {
            const id = getRowId(row);
            return (
              <tr key={id}>
                {selectable && (
                  <td className="table__col--select">
                    <Checkbox
                      variant={selectionVariant}
                      checked={selected.has(id)}
                      onChange={() => onToggleRow?.(id)}
                      aria-label={`Select ${id}`}
                    />
                  </td>
                )}
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={cx(c.align === "end" && "table__col--num", c.cellClassName)}
                  >
                    {c.render ? c.render(row) : (row as Record<string, React.ReactNode>)[c.key]}
                  </td>
                ))}
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
}

/** QC status cell: FAIL = error tint, CAUTION = warning tint, PASS = plain. */
export type QCStatus = "PASS" | "FAIL" | "CAUTION";
export function StatusCell({ status }: { status: QCStatus }) {
  return (
    <span className={`table__status table__status--${status.toLowerCase()}`}>{status}</span>
  );
}

export default Table;
