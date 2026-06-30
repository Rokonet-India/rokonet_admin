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

const actionButtonBase =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-sm text-white transition-colors";

function ActionLink({
  href,
  label,
  className,
  iconClass,
}: {
  href: string;
  label: string;
  className: string;
  iconClass: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={`${actionButtonBase} ${className}`}
    >
      <i className={iconClass} />
    </Link>
  );
}

export default function TableRowActions({
  viewHref,
  editHref,
  onDelete,
  deleteDisabled = false,
  className = "",
}: TableRowActionsProps) {
  return (
    <div className={`flex flex-nowrap items-center gap-1.5 ${className}`}>
      {viewHref && (
        <ActionLink
          href={viewHref}
          label="View"
          className="bg-brand-500 hover:bg-brand-600"
          iconClass="fa-solid fa-eye"
        />
      )}
      {editHref && (
        <ActionLink
          href={editHref}
          label="Edit"
          className="bg-warning-500 hover:bg-warning-600"
          iconClass="fa-solid fa-pen-to-square"
        />
      )}
      {onDelete && (
        <button
          type="button"
          aria-label="Delete"
          title="Delete"
          disabled={deleteDisabled}
          onClick={onDelete}
          className={`${actionButtonBase} bg-error-500 hover:bg-error-600 disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <i className="fa-solid fa-trash" />
        </button>
      )}
    </div>
  );
}
