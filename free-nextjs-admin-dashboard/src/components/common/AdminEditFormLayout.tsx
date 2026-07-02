"use client";

import Link from "next/link";
import React, { FormEvent, ReactNode } from "react";

export function AdminEditFormField({
  label,
  required = false,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
        {label}
        {required ? <span className="text-error-500"> *</span> : null}
      </label>
      {children}
    </div>
  );
}

export function AdminEditFormSection({
  title,
  hideTitle = false,
  children,
}: {
  title?: string;
  hideTitle?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="border-t border-gray-200 px-4 py-5 first:border-t-0 dark:border-gray-800 md:px-6">
      {!hideTitle && title ? (
        <div className="mb-5 border-l-4 border-success-500 pl-3">
          <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
            {title}
          </h3>
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function AdminEditFormSubSection({
  title,
  hideTitle = false,
  onClear,
  children,
}: {
  title?: string;
  hideTitle?: boolean;
  onClear?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="mb-6 last:mb-0">
      {!hideTitle && title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {title}
          </h4>
          {onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <i className="fa-solid fa-eraser" />
              Clear
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {children}
      </div>
    </div>
  );
}

interface AdminEditFormLayoutProps {
  listLabel: string;
  listHref: string;
  entityName: string;
  entityHref: string;
  pageTitle: string;
  cancelHref: string;
  formId: string;
  isLoading?: boolean;
  isSubmitting?: boolean;
  loadingMessage?: string;
  hideEntityBreadcrumb?: boolean;
  submitLabel?: string;
  submittingLabel?: string;
  showFooterActions?: boolean;
  headerExtra?: ReactNode;
  onRefresh?: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  error?: ReactNode;
  children: ReactNode;
}

export default function AdminEditFormLayout({
  listLabel,
  listHref,
  entityName,
  entityHref,
  pageTitle,
  cancelHref,
  formId,
  isLoading = false,
  isSubmitting = false,
  loadingMessage = "Loading...",
  hideEntityBreadcrumb = false,
  submitLabel = "Save",
  submittingLabel = "Saving...",
  showFooterActions = false,
  headerExtra,
  onRefresh,
  onSubmit,
  error,
  children,
}: AdminEditFormLayoutProps) {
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
          {!hideEntityBreadcrumb ? (
            <>
              <li>
                <i className="fa-solid fa-chevron-right text-[10px] text-gray-400" />
              </li>
              <li>
                <Link
                  href={entityHref}
                  className="hover:text-brand-500 dark:hover:text-brand-400"
                >
                  {entityName}
                </Link>
              </li>
            </>
          ) : null}
          <li>
            <i className="fa-solid fa-chevron-right text-[10px] text-gray-400" />
          </li>
          <li className="font-medium text-gray-800 dark:text-white/90">
            {pageTitle}
          </li>
        </ol>
      </nav>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="grid grid-cols-1 gap-4 px-4 py-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center md:px-6">
          <div className="flex items-center justify-start">
            <Link
              href={cancelHref}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <i className="fa-solid fa-arrow-left" />
              Back
            </Link>
          </div>

          <div className="flex items-center justify-center gap-3">
            <h1 className="text-center text-xl font-semibold text-gray-800 dark:text-white/90">
              {pageTitle}
            </h1>
            {onRefresh ? (
              <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                aria-label="Refresh"
              >
                <i
                  className={`fa-solid fa-arrows-rotate ${isLoading ? "animate-spin" : ""}`}
                />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-start gap-2 sm:justify-end">
            {headerExtra}
            <button
              type="submit"
              form={formId}
              disabled={isLoading || isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-success-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-success-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <i className="fa-solid fa-check" />
              {isSubmitting ? submittingLabel : submitLabel}
            </button>
          </div>
        </div>

        {error}

        {isLoading ? (
          <p className="px-4 py-8 text-sm text-gray-500 dark:text-gray-400 md:px-6">
            {loadingMessage}
          </p>
        ) : (
          <form id={formId} onSubmit={onSubmit}>
            {children}

            {showFooterActions ? (
              <div className="flex items-center justify-between gap-3 border-t border-gray-200 px-4 py-4 dark:border-gray-800 md:px-6">
                <Link
                  href={cancelHref}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  <i className="fa-solid fa-xmark" />
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-success-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-success-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <i className="fa-solid fa-check" />
                  {isSubmitting ? submittingLabel : submitLabel}
                </button>
              </div>
            ) : null}
          </form>
        )}
      </div>
    </div>
  );
}
