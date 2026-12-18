"use client";

import Badge from "@/components/ui/badge/Badge";
import PageShell from "@/components/common/PageShell";
import { formatDisplayDate } from "@/utils/dateUtils";
import Link from "next/link";
import React from "react";

/** Label over value, Algova detail style. */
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
  const display = value === null || value === undefined || value === "" ? "-" : String(value);
  return (
    <div className="min-w-0">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className={`text-[13px] font-medium break-words text-slate-900 dark:text-white ${valueClassName}`}>
        {children ?? display}
      </dd>
    </div>
  );
}

/** Titled block inside the page card: heading and a rule between blocks, never a card of its own. */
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
    <div className="border-t border-slate-100 pt-3 pb-3 first:border-t-0 first:pt-0 dark:border-slate-700">
      <h2 className="section-title mb-2 flex items-center gap-1.5">
        {iconClass && <i className={`${iconClass} text-[11px]`} />}
        {title}
      </h2>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 lg:grid-cols-4">{children}</dl>
    </div>
  );
}

const hasValue = (value: string | null | undefined) =>
  value !== null && value !== undefined && String(value).trim() !== "";

function AuditLine({ label, by, on }: { label: string; by?: string | null; on?: string | null }) {
  if (!hasValue(by) && !hasValue(on)) return <span />;
  return (
    <span>
      {label}
      {hasValue(by) && <> by <b className="font-medium text-slate-700 dark:text-slate-300">{by}</b></>}
      {hasValue(on) && <> on {formatDisplayDate(on, "")}</>}
    </span>
  );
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
  const active = isActive === 1;
  const hasToggle = showActiveToggle && !!onToggleActive;
  const showAudit = [createdBy, createdOn, updatedBy, updatedOn].some(hasValue);

  return (
    <PageShell
      title={
        <span className="flex items-center gap-2">
          {entityName}
          {hasToggle && !isLoading && <Badge size="sm" color={active ? "success" : "error"}>{active ? "Active" : "Inactive"}</Badge>}
        </span>
      }
      crumbs={[[listLabel, listHref]]}
      crumbLabel={entityName}
      backHref={listHref}
      actions={
        <>
          {headerExtra}
          <Link href={editHref} className="btn-outline-warning">
            <i className="fa-solid fa-pen text-xs" /> Update
          </Link>
          {hasToggle && (
            <button
              type="button"
              onClick={onToggleActive}
              disabled={isLoading || isTogglingActive}
              className={active ? "btn-outline-gray" : "btn-outline-success"}
            >
              <i className={`fa-solid ${active ? "fa-toggle-off" : "fa-toggle-on"} text-xs`} />
              {isTogglingActive ? "Updating…" : active ? "Deactivate" : "Activate"}
            </button>
          )}
          <button type="button" onClick={onDelete} disabled={isLoading || isDeleting} className="btn-outline-danger">
            <i className="fa-solid fa-trash text-xs" /> Delete
          </button>
        </>
      }
    >
      {error && <div className="mb-2">{error}</div>}
      {isLoading ? <div className="py-6 text-center text-xs text-slate-400">Loading…</div> : children}
      {footerExtra}
      {!isLoading && showAudit && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-slate-100 pt-2 text-xs text-slate-500 dark:border-slate-700">
          <AuditLine label="Created" by={createdBy} on={createdOn} />
          <AuditLine label="Updated" by={updatedBy} on={updatedOn} />
        </div>
      )}
    </PageShell>
  );
}
