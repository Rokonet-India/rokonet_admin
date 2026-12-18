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
    <div className="border-t border-slate-100 pt-3 dark:border-slate-700">
      <div className="mb-2">
        <h4 className="section-title">
          Personal Information
        </h4>
      </div>

      <div className="grid w-full grid-cols-2 gap-x-3 gap-y-2.5 *:flex *:min-w-0 *:flex-col-reverse lg:grid-cols-4">
        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.name, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Full Name
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words capitalize text-slate-900 dark:text-white">
            {displayValue(user?.role, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Role
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.email, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Email Address
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.mobile, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Phone
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.designation, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Designation
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.qualification, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Qualification
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(
              user?.dob ? formatDisplayDate(user.dob) : null,
              isLoading
            )}
          </p>
          <p className="text-xs text-slate-500">
            Date of Birth
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.blood_group, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Blood Group
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(user?.registration_no, isLoading)}
          </p>
          <p className="text-xs text-slate-500">
            Registration No
          </p>
        </div>

        <div>
          <p className="text-[13px] font-medium break-words text-slate-900 dark:text-white">
            {displayValue(
              user?.created_on ? formatDisplayDate(user.created_on) : null,
              isLoading
            )}
          </p>
          <p className="text-xs text-slate-500">
            Member Since
          </p>
        </div>
      </div>
    </div>
  );
}
