"use client";

import Alert from "@/components/ui/alert/Alert";
import {
  GroupIcon,
  UserCircleIcon,
  UserIcon,
} from "@/icons";
import { fetchDashboard } from "@/services/dashboardApi";
import { getAuthSession } from "@/services/authSession";
import React, { useEffect, useState } from "react";

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
}

function MetricCard({ icon, label, value }: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-white/[0.03] md:px-5 md:py-4">
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800">
          {icon}
        </div>
        <div className="min-w-0">
          <span className="block text-sm text-gray-500 dark:text-gray-400">
            {label}
          </span>
          <h4 className="mt-0.5 font-bold text-gray-800 text-title-sm dark:text-white/90">
            {value}
          </h4>
        </div>
      </div>
    </div>
  );
}

export const EcommerceMetrics = () => {
  const [adminName, setAdminName] = useState("");
  const [metrics, setMetrics] = useState({
    totalAdmins: 0,
    totalUsers: 0,
    totalDoctors: 0,
    totalMrs: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view dashboard statistics.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    fetchDashboard(adminId, session.accessToken)
      .then((data) => {
        if (!isMounted) {
          return;
        }

        setAdminName(data.admin_name);
        setMetrics({
          totalAdmins: data.total_admins,
          totalUsers: data.total_users,
          totalDoctors: data.total_doctors,
          totalMrs: data.total_mrs,
        });
      })
      .catch((err) => {
        if (!isMounted) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard statistics."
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

  const displayValue = (value: number) => (isLoading ? "..." : value);

  return (
    <div className="space-y-6">
      {adminName && !isLoading && (
        <div>
          <h2 className="font-semibold text-gray-800 text-theme-xl dark:text-white/90 sm:text-2xl">
            Welcome back, {adminName}
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Here is an overview of your platform statistics.
          </p>
        </div>
      )}

      {error && (
        <Alert variant="error" title="Dashboard unavailable" message={error} />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 md:gap-6">
        <MetricCard
          icon={
            <UserCircleIcon className="size-5 text-gray-800 dark:text-white/90" />
          }
          label="Total Admins"
          value={displayValue(metrics.totalAdmins)}
        />
        <MetricCard
          icon={<GroupIcon className="size-5 text-gray-800 dark:text-white/90" />}
          label="Total Users"
          value={displayValue(metrics.totalUsers)}
        />
        <MetricCard
          icon={<UserIcon className="size-5 text-gray-800 dark:text-white/90" />}
          label="Total Doctors"
          value={displayValue(metrics.totalDoctors)}
        />
        <MetricCard
          icon={<UserIcon className="size-5 text-gray-800 dark:text-white/90" />}
          label="Total MRs"
          value={displayValue(metrics.totalMrs)}
        />
      </div>
    </div>
  );
};
