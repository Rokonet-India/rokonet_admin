"use client";

import { AdminUser } from "@/services/adminProfileApi";
import { formatDisplayDate } from "@/utils/dateUtils";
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

interface UserInfoCardProps {
  user: AdminUser | null;
  isLoading: boolean;
  onEdit?: () => void;
}

export default function UserInfoCard({
  user,
  isLoading,
}: UserInfoCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Personal Information
        </h4>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 w-full">
        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.name, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Full Name
          </p>
        </div>

        <div>
          <p className="text-base font-semibold capitalize text-gray-900 dark:text-white/90">
            {displayValue(user?.role, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Role
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.email, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Email Address
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.mobile, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Phone
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.designation, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Designation
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.qualification, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Qualification
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(
              user?.dob ? formatDisplayDate(user.dob) : null,
              isLoading
            )}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Date of Birth
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.blood_group, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Blood Group
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(user?.registration_no, isLoading)}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Registration No
          </p>
        </div>

        <div>
          <p className="text-base font-semibold text-gray-900 dark:text-white/90">
            {displayValue(
              user?.created_on ? formatDisplayDate(user.created_on) : null,
              isLoading
            )}
          </p>
          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-gray-400">
            Member Since
          </p>
        </div>
      </div>
    </div>
  );
}
