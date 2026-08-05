"use client";

import { AdminUser } from "@/services/adminProfileApi";
import React from "react";

function displayValue(value: string | null | undefined, isLoading: boolean) {
  if (isLoading) {
    return "...";
  }

  if (!value) {
    return "—";
  }

  return value;
}

interface UserAddressCardProps {
  user: AdminUser | null;
  isLoading: boolean;
  onEdit?: () => void;
}

export default function UserAddressCard({
  user,
  isLoading,
}: UserAddressCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Address & Location
        </h4>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 w-full">
        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.city, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            City
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.headquarters, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Headquarters
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.clinic_name, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Clinic Name
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.clinic_address, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Clinic Address
          </p>
        </div>
      </div>
    </div>
  );
}
