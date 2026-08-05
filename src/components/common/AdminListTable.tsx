import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import React from "react";

export interface AdminListColumn {
  key: string;
  label: string;
  sortable?: boolean;
  align?: "center" | "start";
}

type ColumnInput = string | AdminListColumn;

function normalizeColumn(column: ColumnInput): AdminListColumn {
  if (typeof column === "string") {
    return { key: column, label: column, sortable: false, align: "start" };
  }

  return {
    sortable: false,
    align: "start",
    ...column,
  };
}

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

export default function AdminListTable({
  columns,
  colSpan,
  isLoading = false,
  isEmpty = false,
  loadingMessage = "Loading...",
  emptyMessage = "No records found.",
  sortKey,
  sortDirection = "asc",
  onSort,
  children,
}: AdminListTableProps) {
  const normalizedColumns = columns.map(normalizeColumn);

  return (
    <div className="w-full overflow-x-auto">
      <Table className="min-w-full">
        <TableHeader className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50">
          <TableRow>
            {normalizedColumns.map((column) => {
              const isSorted = sortKey === column.key;
              const alignClass =
                column.align === "center" ? "text-center" : "text-start";

              if (column.sortable && onSort) {
                return (
                  <TableCell
                    key={column.key}
                    isHeader
                    className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400 ${alignClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => onSort(column.key)}
                      className={`inline-flex w-full items-center gap-1 transition hover:text-gray-900 dark:hover:text-white/90 ${
                        column.align === "center"
                          ? "justify-center"
                          : "justify-start"
                      }`}
                    >
                      <span>{column.label}</span>
                      <i
                        className={`fa-solid text-[10px] ${
                          isSorted
                            ? sortDirection === "asc"
                              ? "fa-chevron-up text-brand-500"
                              : "fa-chevron-down text-brand-500"
                            : "fa-sort text-gray-400"
                        }`}
                      />
                    </button>
                  </TableCell>
                );
              }

              return (
                <TableCell
                  key={column.key}
                  isHeader
                  className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400 ${alignClass}`}
                >
                  {column.label}
                </TableCell>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
          {isLoading && isEmpty ? (
            <TableRow>
              <TableCell
                colSpan={colSpan}
                className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
              >
                {loadingMessage}
              </TableCell>
            </TableRow>
          ) : isEmpty ? (
            <TableRow>
              <TableCell
                colSpan={colSpan}
                className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            children
          )}
        </TableBody>
      </Table>
    </div>
  );
}
