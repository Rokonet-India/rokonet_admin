"use client";

import React from "react";

interface AdminListPaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  isLoading?: boolean;
}

export default function AdminListPagination({
  page,
  pageSize,
  totalItems,
  pageSizeOptions = [10, 20, 50, 100],
  onPageChange,
  onPageSizeChange,
  isLoading = false,
}: AdminListPaginationProps) {
  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
      <div className="flex items-center gap-2">
        <select
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          disabled={isLoading}
          className="pill-input"
          aria-label="Rows per page"
        >
          {pageSizeOptions.map((option) => (
            <option key={option} value={option}>{option} / page</option>
          ))}
        </select>
        <span className="tabular-nums">{start}–{end} of {totalItems.toLocaleString()}</span>
      </div>
      <div className="flex items-center gap-2 tabular-nums">
        Page {page} of {totalPages}
        <button type="button" className="icon-btn" disabled={page <= 1 || isLoading} onClick={() => onPageChange(page - 1)} aria-label="Previous page">
          <i className="fa-solid fa-chevron-left text-[10px]" />
        </button>
        <button type="button" className="icon-btn" disabled={page >= totalPages || isLoading} onClick={() => onPageChange(page + 1)} aria-label="Next page">
          <i className="fa-solid fa-chevron-right text-[10px]" />
        </button>
      </div>
    </div>
  );
}
