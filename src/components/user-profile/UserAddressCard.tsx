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
    <div className="border-t border-slate-100 pt-3 dark:border-slate-700">
      <div className="mb-2">
        <h4 className="section-title">
          Address & Location
        </h4>
      </div>

      <div className="grid w-full grid-cols-2 gap-x-3 gap-y-2.5 *:flex *:min-w-0 *:flex-col-reverse lg:grid-cols-4">
        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.city, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            City
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.headquarters, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Headquarters
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.clinic_name, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Clinic Name
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.clinic_address, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Clinic Address
          </p>
        </div>
      </div>
    </div>
  );
}
