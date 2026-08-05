"use client";

import { formatDisplayDate } from "@/utils/dateUtils";
import Link from "next/link";
import React from "react";

export function AdminDetailField({
  label,
  value,
  valueClassName = "",
  children,
}: {
  label: string;
  value?: string | number | null;
  valueClassName?: string;
  children?: React.ReactNode;
}) {
  const display =
    value === null || value === undefined || value === ""
      ? "-"
      : String(value);

  return (
    <div>
      {children ? (
        <div className={`text-base font-semibold text-gray-800 dark:text-white/90 ${valueClassName}`}>
          {children}
        </div>
      ) : (
        <p
          className={`text-base font-semibold text-gray-800 dark:text-white/90 ${valueClassName}`}
        >
          {display}
        </p>
      )}
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  );
}

export function AdminDetailSection({
  title,
  iconClass,
  children,
}: {
  title: string;
  iconClass?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-gray-200 px-4 py-5 last:border-b-0 dark:border-gray-800 md:px-6">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-white/90">
        {iconClass ? (
          <i className={`${iconClass} text-gray-500 dark:text-gray-400`} />
        ) : null}
        {title}
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {children}
      </div>
    </div>
  );
}

function hasAuditValue(value: string | null | undefined) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

interface AdminDetailViewLayoutProps {
  listLabel: string;
  listHref: string;
  entityName: string;
  editHref: string;
  isActive?: number;
  isTogglingActive?: boolean;
  onToggleActive?: () => void;
  onDelete: () => void;
  isDeleting?: boolean;
  showActiveToggle?: boolean;
  headerExtra?: React.ReactNode;
  createdBy?: string | null;
  createdOn?: string | null;
  updatedBy?: string | null;
  updatedOn?: string | null;
  isLoading?: boolean;
  error?: React.ReactNode;
  children: React.ReactNode;
  footerExtra?: React.ReactNode;
}

export default function AdminDetailViewLayout({
  listLabel,
  listHref,
  entityName,
  editHref,
  isActive = 0,
  isTogglingActive = false,
  onToggleActive,
  onDelete,
  isDeleting = false,
  showActiveToggle = true,
  headerExtra,
  createdBy,
  createdOn,
  updatedBy,
  updatedOn,
  isLoading = false,
  error,
  children,
  footerExtra,
}: AdminDetailViewLayoutProps) {
  const isActiveStatus = isActive === 1;
  const showCreatedAudit =
    hasAuditValue(createdBy) || hasAuditValue(createdOn);
  const showUpdatedAudit =
    hasAuditValue(updatedBy) || hasAuditValue(updatedOn);
  const showAuditFooter = showCreatedAudit || showUpdatedAudit;

  return (
    <div className="space-y-4">
      <nav className="text-sm text-gray-500 dark:text-gray-400">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link
              href="/"
              className="hover:text-brand-500 dark:hover:text-brand-400"
            >
              Home
            </Link>
          </li>
          <li>
            <i className="fa-solid fa-chevron-right text-[10px] text-gray-400" />
          </li>
          <li>
            <Link
              href={listHref}
              className="hover:text-brand-500 dark:hover:text-brand-400"
            >
              {listLabel}
            </Link>
          </li>
          <li>
            <i className="fa-solid fa-chevron-right text-[10px] text-gray-400" />
          </li>
          <li className="font-medium text-gray-800 dark:text-white/90">
            {entityName}
          </li>
        </ol>
      </nav>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="grid grid-cols-1 gap-4 px-4 py-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center md:px-6">
          <div className="flex items-center justify-start">
            <Link
              href={listHref}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <i className="fa-solid fa-arrow-left" />
              Back
            </Link>
          </div>

          <h1 className="text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            {entityName}
          </h1>

          <div className="flex flex-wrap items-center justify-start gap-2 sm:justify-end">
            {headerExtra}
            <Link
              href={editHref}
              className="inline-flex items-center gap-2 rounded-lg bg-warning-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-warning-600"
            >
              <i className="fa-solid fa-pen-to-square" />
              Update
            </Link>
            {showActiveToggle && onToggleActive ? (
              <button
                type="button"
                onClick={onToggleActive}
                disabled={isLoading || isTogglingActive}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  isActiveStatus
                    ? "bg-success-500 text-white hover:bg-success-600"
                    : "bg-gray-200 text-gray-500 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-600"
                }`}
              >
                <i
                  className={`fa-solid ${isActiveStatus ? "fa-toggle-on" : "fa-toggle-off"}`}
                />
                {isTogglingActive
                  ? "Updating..."
                  : isActiveStatus
                    ? "Active"
                    : "Inactive"}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onDelete}
              disabled={isLoading || isDeleting}
              className="inline-flex items-center gap-2 rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-error-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <i className="fa-solid fa-trash" />
              Delete
            </button>
          </div>
        </div>

        {error}

        <div className="min-h-[120px]">
          {isLoading ? (
            <p className="px-4 py-8 text-sm text-gray-500 dark:text-gray-400 md:px-6">
              Loading details...
            </p>
          ) : (
            children
          )}
        </div>

        {footerExtra}

        {!isLoading && showAuditFooter ? (
          <div className="flex flex-col gap-2 border-t border-gray-200 px-4 py-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400 sm:flex-row sm:items-center sm:justify-between md:px-6">
            {showCreatedAudit ? (
              <p>
                {createdBy ? `Created By ${createdBy}` : ""}
                {createdBy && hasAuditValue(createdOn) ? " On " : ""}
                {hasAuditValue(createdOn) ? formatDisplayDate(createdOn, "") : ""}
              </p>
            ) : null}
            {showUpdatedAudit ? (
              <p>
                {updatedBy ? `Updated By ${updatedBy}` : ""}
                {updatedBy && hasAuditValue(updatedOn) ? " On " : ""}
                {hasAuditValue(updatedOn) ? formatDisplayDate(updatedOn, "") : ""}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
