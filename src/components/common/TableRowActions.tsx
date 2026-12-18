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

/** Algova row actions: solid round buttons, white icons, colour = meaning (sky view, amber edit, rose delete). */
const base = "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs text-white";

export default function TableRowActions({
  viewHref,
  editHref,
  onDelete,
  deleteDisabled = false,
  className = "",
}: TableRowActionsProps) {
  return (
    <div className={`flex flex-nowrap items-center justify-center gap-2 ${className}`}>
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
          className={`${base} bg-rose-600 hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <i className="fa-solid fa-trash" />
        </button>
      )}
    </div>
  );
}
