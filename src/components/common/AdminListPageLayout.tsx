"use client";

import Link from "next/link";
import React from "react";

interface StatItemProps {
  value: React.ReactNode;
  label: string;
  valueClassName?: string;
}

function StatItem({ value, label, valueClassName = "" }: StatItemProps) {
  return (
    <div className="min-w-[72px] text-center">
      <p
        className={`text-base font-semibold text-gray-800 dark:text-white/90 ${valueClassName}`}
      >
        {value}
      </p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  );
}

interface AdminListPageLayoutProps {
  pageTitle: string;
  createHref: string;
  createLabel: string;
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

const filterSelectClass =
  "h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 focus:border-brand-300 focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300";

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
  return (
    <div className="space-y-4">
      <nav className="text-sm text-gray-500 dark:text-gray-400">
        <ol className="flex items-center gap-2">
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
          <li className="font-medium text-gray-800 dark:text-white/90">
            {pageTitle}
          </li>
        </ol>
      </nav>

      {error}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="grid grid-cols-1 gap-4 px-4 py-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center md:px-6">
          <div className="flex items-center justify-start">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <i className="fa-solid fa-arrow-left" />
              Back
            </Link>
          </div>

          <div className="flex items-center justify-center gap-3">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white/90">
              {pageTitle}
            </h1>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading || isRefreshing}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
              aria-label="Refresh"
            >
              <i
                className={`fa-solid fa-arrows-rotate ${isLoading || isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-2 sm:justify-end">
            {secondaryAction}
            <Link
              href={createHref}
              className="inline-flex items-center gap-2 rounded-lg bg-success-500 px-4 py-2.5 text-sm font-medium text-white shadow-theme-xs transition hover:bg-success-600"
            >
              <i className="fa-solid fa-plus" />
              {createLabel}
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-b border-gray-200 px-4 py-4 xl:flex-row xl:items-end xl:justify-between dark:border-gray-800 md:px-6">
          <div className="flex flex-wrap items-start gap-6 sm:gap-8">
            <StatItem
              value={isLoading ? "..." : total}
              label="Total"
            />
            {activeCount !== undefined && (
              <StatItem
                value={isLoading ? "..." : activeCount}
                label="Active"
                valueClassName="text-success-600 dark:text-success-500"
              />
            )}
            {inactiveCount !== undefined && (
              <StatItem
                value={isLoading ? "..." : inactiveCount}
                label="Inactive"
                valueClassName="text-error-600 dark:text-error-500"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {toolbarExtra}
            {showStatusFilter && onStatusFilterChange && (
              <select
                value={statusFilter}
                onChange={(event) => onStatusFilterChange(event.target.value)}
                className={filterSelectClass}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            )}
            <div className="relative min-w-[220px] flex-1 sm:flex-none">
              <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
              <input
                type="text"
                value={searchValue}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search"
                className="h-10 w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-3 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-hidden focus:ring-2 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-gray-500 sm:w-64"
              />
            </div>
          </div>
        </div>

        {children}

        {footer}
      </div>
    </div>
  );
}

export { filterSelectClass };
