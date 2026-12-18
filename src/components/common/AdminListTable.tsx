import React from "react";

export interface AdminListColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: "center" | "start";
}

type ColumnInput = string | AdminListColumn;

const normalizeColumn = (column: ColumnInput): AdminListColumn =>
  typeof column === "string" ? { key: column, label: column } : column;

interface AdminListTableProps {
  columns: ColumnInput[];
  colSpan: number;
  isLoading?: boolean;
  isEmpty?: boolean;
  loadingMessage?: string;
  emptyMessage?: string;
  sortKey?: string;
  sortDirection?: "asc" | "desc";
  onSort?: (key: string) => void;
  children: React.ReactNode;
}

/** Algova table: one pill-shaped header row, compact rows with hairline rules, violet hover. */
export default function AdminListTable({
  columns,
  colSpan,
  isLoading = false,
  isEmpty = false,
  loadingMessage = "Loading…",
  emptyMessage = "No records found",
  sortKey,
  sortDirection = "asc",
  onSort,
  children,
}: AdminListTableProps) {
  const th =
    "bg-slate-100 px-2 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-600 first:rounded-l-full first:pl-3 last:rounded-r-full last:pr-3 dark:bg-white/5 dark:text-slate-300";

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr>
            {columns.map(normalizeColumn).map((column) => {
              const align = column.align === "start" ? "text-left" : "text-center";
              if (!column.sortable || !onSort) {
                return <th key={column.key} className={`${th} ${align}`}>{column.label}</th>;
              }
              const isSorted = sortKey === column.key;
              return (
                <th
                  key={column.key}
                  className={`${th} ${align}`}
                  aria-sort={isSorted ? (sortDirection === "asc" ? "ascending" : "descending") : undefined}
                >
                  <button
                    type="button"
                    onClick={() => onSort(column.key)}
                    className={`inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white ${column.align === "start" ? "" : "justify-center"}`}
                  >
                    {column.label}
                    <i
                      className={`fa-solid text-[9px] ${
                        isSorted
                          ? `${sortDirection === "asc" ? "fa-chevron-up" : "fa-chevron-down"} text-violet-600 dark:text-violet-400`
                          : "fa-sort text-slate-400"
                      }`}
                    />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="[&>tr:hover]:bg-violet-50/50 dark:[&>tr:hover]:bg-violet-500/5">
          {isEmpty ? (
            <tr>
              <td colSpan={colSpan} className="px-2 py-6 text-center text-xs text-slate-400">
                {isLoading ? loadingMessage : emptyMessage}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
}
