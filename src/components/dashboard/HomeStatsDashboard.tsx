"use client";

import Alert from "@/components/ui/alert/Alert";
import { fetchDbTableStats, type DbTableStat } from "@/services/statsApi";
import { getAuthSession } from "@/services/authSession";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";

type TableAccent = {
  label: string;
  iconClass: string;
  iconBg: string;
  iconColor: string;
  barColor: string;
  href?: string;
};

const TABLE_ACCENTS: Record<string, TableAccent> = {
  doctor: {
    label: "Doctors",
    iconClass: "fa-solid fa-user-doctor",
    iconBg: "bg-brand-50 dark:bg-brand-500/15",
    iconColor: "text-brand-500",
    barColor: "bg-brand-500",
    href: "/doctor",
  },
  mr: {
    label: "Medical Reps",
    iconClass: "fa-solid fa-users",
    iconBg: "bg-success-50 dark:bg-success-500/15",
    iconColor: "text-success-600 dark:text-success-500",
    barColor: "bg-success-500",
    href: "/mr",
  },
  jobs: {
    label: "Jobs",
    iconClass: "fa-solid fa-briefcase",
    iconBg: "bg-warning-50 dark:bg-warning-500/15",
    iconColor: "text-warning-600 dark:text-orange-400",
    barColor: "bg-warning-500",
    href: "/jobs",
  },
  appointments: {
    label: "Appointments",
    iconClass: "fa-solid fa-calendar-check",
    iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15",
    iconColor: "text-blue-light-500",
    barColor: "bg-blue-light-500",
  },
  connection: {
    label: "Connections",
    iconClass: "fa-solid fa-link",
    iconBg: "bg-brand-50 dark:bg-brand-500/15",
    iconColor: "text-brand-400",
    barColor: "bg-brand-400",
  },
  tour_plan: {
    label: "Tour Plans",
    iconClass: "fa-solid fa-route",
    iconBg: "bg-success-50 dark:bg-success-500/15",
    iconColor: "text-success-500",
    barColor: "bg-success-400",
  },
  news: {
    label: "News",
    iconClass: "fa-solid fa-newspaper",
    iconBg: "bg-error-50 dark:bg-error-500/15",
    iconColor: "text-error-600 dark:text-error-500",
    barColor: "bg-error-500",
    href: "/news",
  },
  digital_reminder: {
    label: "Reminders",
    iconClass: "fa-solid fa-bell",
    iconBg: "bg-warning-50 dark:bg-warning-500/15",
    iconColor: "text-warning-500",
    barColor: "bg-orange-400",
  },
  requirement: {
    label: "Requirements",
    iconClass: "fa-solid fa-clipboard-list",
    iconBg: "bg-blue-light-50 dark:bg-blue-light-500/15",
    iconColor: "text-blue-light-500",
    barColor: "bg-blue-light-400",
  },
  sample: {
    label: "Samples",
    iconClass: "fa-solid fa-box",
    iconBg: "bg-gray-100 dark:bg-white/5",
    iconColor: "text-gray-600 dark:text-gray-300",
    barColor: "bg-gray-400",
  },
};

function formatTableLabel(table: string) {
  return table
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getTableAccent(table: string): TableAccent {
  return (
    TABLE_ACCENTS[table] ?? {
      label: formatTableLabel(table),
      iconClass: "fa-solid fa-table",
      iconBg: "bg-gray-100 dark:bg-white/5",
      iconColor: "text-gray-600 dark:text-gray-300",
      barColor: "bg-brand-500",
    }
  );
}

function activePercent(stat: DbTableStat) {
  if (stat.total <= 0) {
    return 0;
  }
  return Math.round((stat.active / stat.total) * 100);
}

interface SummaryCardProps {
  label: string;
  value: string | number;
  iconClass: string;
  accentClass: string;
}

function SummaryCard({ label, value, iconClass, accentClass }: SummaryCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3.5 py-3.5 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accentClass}`}
        >
          <i className={`${iconClass} text-sm`} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs text-gray-500 dark:text-gray-400">{label}</p>
          <p className="mt-0.5 font-bold text-gray-800 text-base dark:text-white/90">{value}</p>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  stat: DbTableStat;
  isLoading: boolean;
}

function StatCard({ stat, isLoading }: StatCardProps) {
  const accent = getTableAccent(stat.table);
  const percent = activePercent(stat);

  const content = (
    <div className="group rounded-xl border border-gray-200 bg-white px-3.5 py-3.5 transition-colors dark:border-gray-800 dark:bg-white/[0.03] hover:border-brand-200 dark:hover:border-brand-500/30">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accent.iconBg}`}
        >
          <i
            className={`${accent.iconClass} text-sm ${accent.iconColor}`}
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-medium text-gray-500 dark:text-gray-400">
              {accent.label}
            </p>
            <p className="shrink-0 font-bold text-gray-800 text-base dark:text-white/90">
              {isLoading ? "..." : stat.total.toLocaleString()}
            </p>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className={`h-full rounded-full ${accent.barColor}`}
              style={{ width: isLoading ? "0%" : `${percent}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
            <span className="text-success-600 dark:text-success-500">
              {isLoading ? "..." : `${stat.active} active`}
            </span>
            <span>{isLoading ? "..." : `${percent}%`}</span>
            <span>{isLoading ? "..." : `${stat.inactive} inactive`}</span>
          </div>
        </div>
      </div>
    </div>
  );

  if (accent.href) {
    return (
      <Link href={accent.href} className="block">
        {content}
      </Link>
    );
  }

  return content;
}

function StatCardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-gray-200 bg-white px-3.5 py-3.5 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-gray-200 dark:bg-gray-800" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-3/4 rounded bg-gray-200 dark:bg-gray-800" />
          <div className="h-1.5 rounded-full bg-gray-200 dark:bg-gray-800" />
          <div className="h-2.5 w-full rounded bg-gray-200 dark:bg-gray-800" />
        </div>
      </div>
    </div>
  );
}

export default function HomeStatsDashboard() {
  const [tables, setTables] = useState<DbTableStat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [adminName, setAdminName] = useState("");

  const loadStats = useCallback(async (isSilent = false) => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view dashboard statistics.");
      setIsLoading(false);
      return;
    }

    setAdminName(session.name ?? "");
    if (isSilent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError("");

    try {
      const data = await fetchDbTableStats(adminId);
      setTables(data.tables);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard statistics."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const summary = useMemo(() => {
    return tables.reduce(
      (acc, table) => ({
        total: acc.total + table.total,
        active: acc.active + table.active,
        inactive: acc.inactive + table.inactive,
      }),
      { total: 0, active: 0, inactive: 0 }
    );
  }, [tables]);

  const activeRate =
    summary.total > 0 ? Math.round((summary.active / summary.total) * 100) : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate font-semibold text-gray-800 text-base dark:text-white/90 sm:text-lg">
            {adminName ? `Welcome, ${adminName}` : "Dashboard Overview"}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Platform statistics across all modules
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadStats(true)}
          disabled={isLoading || isRefreshing}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-300 dark:hover:bg-white/[0.06]"
        >
          <i
            className={`fa-solid fa-rotate-right text-[10px] ${isRefreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>

      {error && (
        <Alert variant="error" title="Unable to load statistics" message={error} />
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
        <SummaryCard
          label="Total Records"
          value={isLoading ? "..." : summary.total.toLocaleString()}
          iconClass="fa-solid fa-database text-brand-500"
          accentClass="bg-brand-50 dark:bg-brand-500/15"
        />
        <SummaryCard
          label="Active"
          value={isLoading ? "..." : summary.active.toLocaleString()}
          iconClass="fa-solid fa-circle-check text-success-600 dark:text-success-500"
          accentClass="bg-success-50 dark:bg-success-500/15"
        />
        <SummaryCard
          label="Inactive"
          value={isLoading ? "..." : summary.inactive.toLocaleString()}
          iconClass="fa-solid fa-circle-pause text-gray-600 dark:text-gray-300"
          accentClass="bg-gray-100 dark:bg-white/5"
        />
        <SummaryCard
          label="Active Rate"
          value={isLoading ? "..." : `${activeRate}%`}
          iconClass="fa-solid fa-chart-line text-warning-600 dark:text-orange-400"
          accentClass="bg-warning-50 dark:bg-warning-500/15"
        />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:gap-3">
        {isLoading
          ? Array.from({ length: 10 }).map((_, index) => (
              <StatCardSkeleton key={index} />
            ))
          : tables.map((stat) => (
              <StatCard key={stat.table} stat={stat} isLoading={isLoading} />
            ))}
      </div>
    </div>
  );
}
