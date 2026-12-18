"use client";

import PageShell from "@/components/common/PageShell";
import Link from "next/link";
import React, { FormEvent, ReactNode } from "react";

/** Form field: label (* when required) over the control. */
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
      <label className="mb-0.5 block text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
        {required && <span className="text-rose-500"> *</span>}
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
    <div className="border-t border-slate-100 py-3 first:border-t-0 first:pt-0 dark:border-slate-700">
      {!hideTitle && title && <h2 className="section-title mb-2">{title}</h2>}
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
    <div className="mb-4 last:mb-0">
      {!hideTitle && title && (
        <div className="mb-2 flex items-center justify-between gap-3">
          <h3 className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{title}</h3>
          {onClear && (
            <button type="button" onClick={onClear} className="btn-ghost">
              <i className="fa-solid fa-eraser text-xs" /> Clear
            </button>
          )}
        </div>
      )}
      <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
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
  loadingMessage = "Loading…",
  hideEntityBreadcrumb = false,
  submitLabel = "Save",
  submittingLabel = "Saving…",
  showFooterActions = false,
  headerExtra,
  onRefresh,
  onSubmit,
  error,
  children,
}: AdminEditFormLayoutProps) {
  const saveButton = (inForm: boolean) => (
    <button
      type="submit"
      {...(inForm ? {} : { form: formId })}
      disabled={isLoading || isSubmitting}
      className="btn-success"
    >
      <i className="fa-solid fa-check text-xs" /> {isSubmitting ? submittingLabel : submitLabel}
    </button>
  );

  return (
    <PageShell
      title={pageTitle}
      crumbs={hideEntityBreadcrumb ? [[listLabel, listHref]] : [[listLabel, listHref], [entityName, entityHref]]}
      backHref={cancelHref}
      onReload={onRefresh}
      isReloading={isLoading}
      actions={<>{headerExtra}{saveButton(false)}</>}
    >
      {error && <div className="mb-2">{error}</div>}
      {isLoading ? (
        <div className="py-6 text-center text-xs text-slate-400">{loadingMessage}</div>
      ) : (
        <form id={formId} onSubmit={onSubmit}>
          {children}
          {showFooterActions && (
            <div className="mt-2 flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
              <Link href={cancelHref} className="btn-ghost">Cancel</Link>
              {saveButton(true)}
            </div>
          )}
        </form>
      )}
    </PageShell>
  );
}
