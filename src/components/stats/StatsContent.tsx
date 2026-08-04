"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAuthSession } from "@/services/authSession";
import {
  DbTableStat,
  fetchDbTableStats,
  formatTableName,
} from "@/services/statsApi";
import React, { useEffect, useMemo, useState } from "react";

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
        {value}
      </h4>
    </div>
  );
}

export default function StatsContent() {
  const [tables, setTables] = useState<DbTableStat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view statistics.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    fetchDbTableStats(adminId)
      .then((data) => {
        if (isMounted) {
          setTables(data.tables);
        }
      })
      .catch((err) => {
        if (!isMounted) {
          return;
        }

        setError(
          err instanceof Error ? err.message : "Failed to load statistics."
        );
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const totals = useMemo(() => {
    return tables.reduce(
      (acc, row) => ({
        total: acc.total + row.total,
        active: acc.active + row.active,
        inactive: acc.inactive + row.inactive,
      }),
      { total: 0, active: 0, inactive: 0 }
    );
  }, [tables]);

  return (
    <div className="space-y-6">
      <PageBreadcrumb pageTitle="Stats" showTitle={false} />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            Database Statistics
          </h2>
        </div>

        <div className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6">
          {error && (
            <Alert variant="error" title="Unable to load stats" message={error} />
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-6">
            <SummaryCard
              label="Total Records"
              value={isLoading ? "..." : totals.total}
            />
            <SummaryCard
              label="Active Records"
              value={isLoading ? "..." : totals.active}
            />
            <SummaryCard
              label="Inactive Records"
              value={isLoading ? "..." : totals.inactive}
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-white/[0.05]">
            <div className="max-w-full overflow-x-auto">
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Table
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Total
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Active
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Inactive
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {isLoading ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
                      >
                        Loading statistics...
                      </TableCell>
                    </TableRow>
                  ) : tables.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
                      >
                        No statistics available.
                      </TableCell>
                    </TableRow>
                  ) : (
                    tables.map((row) => (
                      <TableRow key={row.table}>
                        <TableCell className="px-5 py-4 text-start text-theme-sm font-medium text-gray-800 dark:text-white/90">
                          {formatTableName(row.table)}
                        </TableCell>
                        <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                          {row.total}
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <Badge size="sm" color="success">
                            {row.active}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-5 py-4">
                          <Badge
                            size="sm"
                            color={row.inactive > 0 ? "error" : "light"}
                          >
                            {row.inactive}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
