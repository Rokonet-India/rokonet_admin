"use client";

import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import AdminListTable from "@/components/common/AdminListTable";
import PageShell from "@/components/common/PageShell";
import TableRowActions from "@/components/common/TableRowActions";
import { centeredCellClass } from "@/components/common/adminListUtils";
import { getAuthSession } from "@/services/authSession";
import { fetchDbTableStats, formatTableName, type DbTableStat } from "@/services/statsApi";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useState } from "react";

const MODULES: Record<string, { label: string; icon: string; href?: string }> = {
  doctor: { label: "Doctors", icon: "fa-solid fa-user-doctor", href: "/doctor" },
  mr: { label: "Medical Reps", icon: "fa-solid fa-user-tie", href: "/mr" },
  jobs: { label: "Jobs", icon: "fa-solid fa-briefcase", href: "/jobs" },
  news: { label: "News", icon: "fa-solid fa-newspaper", href: "/news" },
  appointments: { label: "Appointments", icon: "fa-solid fa-calendar-check" },
  connection: { label: "Connections", icon: "fa-solid fa-link" },
  tour_plan: { label: "Tour Plans", icon: "fa-solid fa-route" },
  digital_reminder: { label: "Reminders", icon: "fa-solid fa-bell" },
  requirement: { label: "Requirements", icon: "fa-solid fa-clipboard-list" },
  sample: { label: "Samples", icon: "fa-solid fa-box" },
};
const moduleOf = (table: string) => MODULES[table] ?? { label: formatTableName(table), icon: "fa-solid fa-table" };

const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
const fmt = (n: number) => n.toLocaleString("en-IN");

const QUICK_ACTIONS: [label: string, href: string, icon: string][] = [
  ["Add Doctor", "/doctor/add", "fa-solid fa-user-doctor"],
  ["Add MR", "/mr/add", "fa-solid fa-user-tie"],
  ["Post Job", "/jobs/add", "fa-solid fa-briefcase"],
  ["Post News", "/news/add", "fa-solid fa-newspaper"],
  ["Send Notification", "/send-notification", "fa-solid fa-bell"],
];

/** One headline number per cell; a quiet secondary line under it. */
function Kpi({ label, value, detail, href, tone }: { label: string; value: string; detail?: string; href?: string; tone?: string }) {
  const body = (
    <div className="h-full px-4 py-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`mt-0.5 text-2xl font-semibold tabular-nums ${tone ?? "text-slate-900 dark:text-white"}`}>{value}</div>
      {detail && <div className="mt-0.5 truncate text-xs text-slate-400">{detail}</div>}
    </div>
  );
  return href ? <Link href={href} className="block hover:bg-slate-50 dark:hover:bg-white/5">{body}</Link> : body;
}

/** Active vs inactive as one thin stacked bar, scaled to the largest module so lengths compare across rows. */
function ShareBar({ stat, max }: { stat: DbTableStat; max: number }) {
  const width = max > 0 ? (stat.total / max) * 100 : 0;
  return (
    <div className="h-2 w-40 rounded-full bg-slate-100 dark:bg-white/5" title={`${fmt(stat.active)} active · ${fmt(stat.inactive)} inactive`}>
      <div className="flex h-full gap-[2px]" style={{ width: `${width}%` }}>
        {stat.active > 0 && <div className="h-full rounded-full bg-emerald-500" style={{ flexGrow: stat.active }} />}
        {stat.inactive > 0 && <div className="h-full rounded-full bg-slate-300 dark:bg-slate-500" style={{ flexGrow: stat.inactive }} />}
      </div>
    </div>
  );
}

export default function HomeStatsDashboard() {
  const [tables, setTables] = useState<DbTableStat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [adminName, setAdminName] = useState("");

  const loadStats = useCallback(async () => {
    const session = getAuthSession();
    if (!session?.userId) {
      setError("Please sign in to view dashboard statistics.");
      setIsLoading(false);
      return;
    }
    setAdminName(session.name ?? "");
    setIsLoading(true);
    setError("");
    try {
      const data = await fetchDbTableStats(session.userId);
      setTables([...data.tables].sort((a, b) => b.total - a.total));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard statistics.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const summary = useMemo(
    () =>
      tables.reduce(
        (acc, t) => ({ total: acc.total + t.total, active: acc.active + t.active, inactive: acc.inactive + t.inactive }),
        { total: 0, active: 0, inactive: 0 }
      ),
    [tables]
  );
  const byTable = (name: string) => tables.find((t) => t.table === name);
  const doctors = byTable("doctor");
  const mrs = byTable("mr");
  const max = Math.max(0, ...tables.map((t) => t.total));
  const show = (n: number | undefined) => (isLoading || n === undefined ? "…" : fmt(n));

  return (
    <PageShell
      title={adminName ? `Welcome, ${adminName}` : "Home"}
      root
      icon="fa-solid fa-house"
      onReload={loadStats}
      isReloading={isLoading}
      actions={QUICK_ACTIONS.map(([label, href, icon]) => (
        <Link key={href} href={href} className="btn-outline-gray">
          <i className={`${icon} text-xs text-violet-600 dark:text-violet-400`} /> {label}
        </Link>
      ))}
    >
      {error && (
        <div className="mb-3">
          <Alert variant="error" title="Unable to load statistics" message={error} />
        </div>
      )}

      <div className="space-y-4">
        <div className="grid grid-cols-2 divide-slate-100 overflow-hidden rounded-xl border border-slate-200 md:grid-cols-3 xl:grid-cols-6 xl:divide-x dark:divide-slate-700">
          <Kpi label="Total records" value={show(summary.total)} detail={`across ${tables.length || "…"} modules`} />
          <Kpi label="Active" value={show(summary.active)} tone="text-emerald-600 dark:text-emerald-400" detail={`${pct(summary.active, summary.total)}% of all records`} />
          <Kpi label="Inactive" value={show(summary.inactive)} tone="text-rose-600 dark:text-rose-400" detail={`${pct(summary.inactive, summary.total)}% of all records`} />
          <Kpi label="Active rate" value={isLoading ? "…" : `${pct(summary.active, summary.total)}%`} />
          <Kpi label="Doctors" value={show(doctors?.total)} detail={doctors && `${fmt(doctors.active)} active`} href="/doctor" />
          <Kpi label="Medical Reps" value={show(mrs?.total)} detail={mrs && `${fmt(mrs.active)} active`} href="/mr" />
        </div>

        <div className="border-t border-slate-100 pt-3 dark:border-slate-700">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="section-title">Records by module</h2>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-emerald-500" /> Active</span>
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-slate-300 dark:bg-slate-500" /> Inactive</span>
            </div>
          </div>
          <AdminListTable
            columns={[
              { key: "module", label: "Module", align: "start" },
              "Total",
              "Active",
              { key: "inactive", label: "Inactive", className: "hidden sm:table-cell" },
              "Active rate",
              { key: "share", label: "Share", className: "hidden md:table-cell" },
              "Actions",
            ]}
            colSpan={7}
            isLoading={isLoading}
            isEmpty={tables.length === 0}
            emptyMessage="No statistics available"
          >
            {tables.map((stat) => {
              const m = moduleOf(stat.table);
              const rate = pct(stat.active, stat.total);
              return (
                <tr key={stat.table}>
                  <td className={`${centeredCellClass} !text-left`}>
                    <span className="flex items-center gap-2 font-medium text-slate-900 dark:text-white">
                      <span className="grid size-7 place-items-center rounded-full bg-violet-50 text-xs text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
                        <i className={m.icon} />
                      </span>
                      {m.label}
                    </span>
                  </td>
                  <td className={`${centeredCellClass} font-semibold tabular-nums`}>{fmt(stat.total)}</td>
                  <td className={`${centeredCellClass} tabular-nums`}>{fmt(stat.active)}</td>
                  <td className={`${centeredCellClass} hidden tabular-nums sm:table-cell`}>{fmt(stat.inactive)}</td>
                  <td className={centeredCellClass}>
                    <Badge size="sm" color={rate >= 75 ? "success" : rate >= 40 ? "warning" : "error"}>{rate}%</Badge>
                  </td>
                  <td className={`${centeredCellClass} hidden md:table-cell`}>
                    <div className="flex justify-center"><ShareBar stat={stat} max={max} /></div>
                  </td>
                  <td className={centeredCellClass}>
                    {m.href ? <TableRowActions viewHref={m.href} /> : <span className="text-slate-300">-</span>}
                  </td>
                </tr>
              );
            })}
          </AdminListTable>
        </div>
      </div>
    </PageShell>
  );
}
