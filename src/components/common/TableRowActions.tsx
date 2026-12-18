"use client";

import Link from "next/link";
import React from "react";

export interface TableRowActionsProps {
  viewHref?: string;
  editHref?: string;
  onDelete?: () => void;
  deleteDisabled?: boolean;
  className?: string;
}

/** Quiet round icon buttons; colour (sky view, amber edit, rose delete) shows on hover/focus only. */
const base =
  "inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-surface text-xs text-slate-500 outline-none focus-visible:ring-2 focus-visible:ring-violet-300 dark:text-slate-400";

export default function TableRowActions({
  viewHref,
  editHref,
  onDelete,
  deleteDisabled = false,
  className = "",
}: TableRowActionsProps) {
  return (
    <div className={`flex flex-nowrap items-center justify-center gap-1.5 ${className}`}>
      {viewHref && (
        <Link href={viewHref} aria-label="View" title="View" className={`${base} hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-500/10 dark:hover:text-sky-400`}>
          <i className="fa-solid fa-eye" />
        </Link>
      )}
      {editHref && (
        <Link href={editHref} aria-label="Edit" title="Edit" className={`${base} hover:border-amber-300 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10 dark:hover:text-amber-400`}>
          <i className="fa-solid fa-pen" />
        </Link>
      )}
      {onDelete && (
        <button
          type="button"
          aria-label="Delete"
          title="Delete"
          disabled={deleteDisabled}
          onClick={onDelete}
          className={`${base} hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-rose-500/10 dark:hover:text-rose-400`}
        >
          <i className="fa-solid fa-trash" />
        </button>
      )}
    </div>
  );
}
