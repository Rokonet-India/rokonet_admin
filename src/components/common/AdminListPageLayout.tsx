"use client";

import PageShell, { SearchBox, type ToolbarStat } from "@/components/common/PageShell";
import Link from "next/link";
import React from "react";

interface AdminListPageLayoutProps {
  pageTitle: string;
  createHref?: string;
  createLabel?: string;
  onRefresh: () => void;
  isLoading?: boolean;
  isRefreshing?: boolean;
  total: number;
  activeCount?: number;
  inactiveCount?: number;
  searchValue: string;
  onSearchChange: (value: string) => void;
  statusFilter?: string;
  onStatusFilterChange?: (value: string) => void;
  showStatusFilter?: boolean;
  secondaryAction?: React.ReactNode;
  toolbarExtra?: React.ReactNode;
  error?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const filterSelectClass = "pill-input";

export default function AdminListPageLayout({
  pageTitle,
  createHref,
  createLabel,
  onRefresh,
  isLoading = false,
  isRefreshing = false,
  total,
  activeCount,
  inactiveCount,
  searchValue,
  onSearchChange,
  statusFilter = "all",
  onStatusFilterChange,
  showStatusFilter = true,
  secondaryAction,
  toolbarExtra,
  error,
  footer,
  children,
}: AdminListPageLayoutProps) {
  const show = (n: number) => (isLoading ? "…" : n.toLocaleString());
  const stats: ToolbarStat[] = [["Total", show(total)]];
  if (activeCount !== undefined) stats.push(["Active", show(activeCount), "green"]);
  if (inactiveCount !== undefined) stats.push(["Inactive", show(inactiveCount), "red"]);

  return (
    <PageShell
      title={pageTitle}
      backHref="/"
      onReload={onRefresh}
      isReloading={isLoading || isRefreshing}
      actions={
        <>
          {secondaryAction}
          {createHref && (
            <Link href={createHref} className="btn-success">
              <i className="fa-solid fa-plus text-xs" /> {createLabel}
            </Link>
          )}
        </>
      }
      stats={stats}
      filters={
        <>
          {toolbarExtra}
          {showStatusFilter && onStatusFilterChange && (
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className={filterSelectClass}
              aria-label="Status"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          )}
          <SearchBox value={searchValue} onChange={onSearchChange} />
        </>
      }
    >
      {error && <div className="mb-2">{error}</div>}
      {children}
      {footer}
    </PageShell>
  );
}

export { filterSelectClass };
