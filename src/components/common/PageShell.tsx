"use client";

import { navIconFor } from "@/layout/nav";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";

export type Crumb = [label: string, href: string];

/** "Count 12" figures on the left of a list toolbar; tone colours the number. */
export type ToolbarStat = [label: string, value: React.ReactNode, tone?: "green" | "red" | "dark"];
const STAT_TONE = { dark: "text-slate-900 dark:text-white", green: "text-emerald-600 dark:text-emerald-400", red: "text-rose-600 dark:text-rose-400" };

/**
 * Algova page frame: breadcrumb (Home › crumbs › title) over one card whose header row is
 * back · centred icon + title + reload, then the page's actions centred on their own row,
 * then the stats/filters toolbar, then the content.
 */
export default function PageShell({
  title,
  crumbLabel,
  crumbs = [],
  root = false,
  icon,
  backHref,
  onReload,
  isReloading = false,
  actions,
  stats,
  filters,
  children,
}: {
  title: React.ReactNode;
  /** Plain breadcrumb text when title carries extras (badges). */
  crumbLabel?: React.ReactNode;
  crumbs?: Crumb[];
  root?: boolean;
  icon?: string;
  backHref?: string;
  onReload?: () => void;
  isReloading?: boolean;
  actions?: React.ReactNode;
  stats?: ToolbarStat[];
  filters?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const iconClass = icon ?? navIconFor(pathname);
  const crumbLink = "font-medium text-violet-600 hover:text-violet-800 hover:underline dark:text-violet-400";
  const chevron = <i className="fa-solid fa-chevron-right text-[9px] text-slate-300 dark:text-slate-600" aria-hidden="true" />;

  return (
    <>
      <nav className="mb-1.5 flex min-w-0 flex-wrap items-center gap-1.5 px-0.5 text-[13px]" aria-label="Breadcrumb">
        {root ? (
          <span className="flex items-center gap-1 font-semibold text-slate-900 dark:text-white" aria-current="page">
            <i className="fa-solid fa-house text-[11px]" /> Home
          </span>
        ) : (
          <>
            <Link href="/" className={`flex shrink-0 items-center gap-1 ${crumbLink}`}>
              <i className="fa-solid fa-house text-[11px]" /> Home
            </Link>
            {crumbs.map(([label, href]) => (
              <span key={href} className="flex shrink-0 items-center gap-1.5">
                {chevron}
                <Link href={href} className={crumbLink}>{label}</Link>
              </span>
            ))}
            {chevron}
            <span className="min-w-0 truncate font-semibold text-slate-900 dark:text-white" aria-current="page">{crumbLabel ?? title}</span>
          </>
        )}
      </nav>

      <section className="card p-3">
        <div className="mb-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div>
            {!root && (
              <button
                type="button"
                className="icon-btn"
                title="Back"
                aria-label="Back"
                onClick={() => (backHref ? router.push(backHref) : router.back())}
              >
                <i className="fa-solid fa-arrow-left" />
              </button>
            )}
          </div>
          <div className="flex min-w-0 items-center justify-center gap-1.5">
            <h1 className="flex min-w-0 items-center gap-1.5 text-base font-semibold text-slate-900 dark:text-white">
              <i className={`${iconClass} shrink-0 text-sm text-violet-600 dark:text-violet-400`} aria-hidden="true" />
              <span className="truncate">{title}</span>
            </h1>
            {onReload && (
              <button
                type="button"
                className="grid size-7 shrink-0 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50 dark:hover:bg-white/5"
                title="Reload"
                aria-label="Reload"
                disabled={isReloading}
                onClick={onReload}
              >
                <i className="fa-solid fa-rotate-right text-xs" />
              </button>
            )}
          </div>
          <div />
        </div>

        {actions && (
          <div className="mb-2 flex flex-wrap items-center justify-center gap-1.5 border-y border-slate-100 py-2 dark:border-slate-700">
            {actions}
          </div>
        )}

        {(stats || filters) && (
          <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {stats && (
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500 tabular-nums">
                {stats.map(([label, value, tone = "dark"]) => (
                  <span key={label} className="whitespace-nowrap">
                    {label} <b className={`font-semibold ${STAT_TONE[tone]}`}>{value}</b>
                  </span>
                ))}
              </div>
            )}
            {filters && (
              <div className="grid w-full grid-cols-2 gap-1.5 *:w-full *:min-w-0 *:last:col-span-2 sm:ml-auto sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-end sm:*:w-auto">
                {filters}
              </div>
            )}
          </div>
        )}

        {children}
      </section>
    </>
  );
}

/** Pill search box; always the last filter. */
export function SearchBox({ value, onChange, placeholder = "Search…" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="relative block">
      <i className="fa-solid fa-magnifying-glass pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[11px] text-slate-400" />
      <input
        className="pill-input w-full cursor-text pl-8 sm:w-44"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
