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

/** Solid round icon buttons with white icons: sky view, amber edit, rose delete. */
const base =
  "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs text-white outline-none transition-colors focus-visible:ring-2 focus-visible:ring-violet-300";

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
        <Link href={viewHref} aria-label="View" title="View" className={`${base} bg-sky-500 hover:bg-sky-600`}>
          <i className="fa-solid fa-eye" />
        </Link>
      )}
      {editHref && (
        <Link href={editHref} aria-label="Edit" title="Edit" className={`${base} bg-amber-500 hover:bg-amber-600`}>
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
          className={`${base} bg-rose-500 hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <i className="fa-solid fa-trash" />
        </button>
      )}
    </div>
  );
}
