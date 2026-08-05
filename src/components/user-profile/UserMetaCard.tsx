"use client";

import { AdminUser } from "@/services/adminProfileApi";
import React from "react";
import UserAvatar from "@/components/common/UserAvatar";
import Link from "next/link";

function displayValue(value: string | null | undefined, isLoading: boolean) {
  if (isLoading) {
    return "...";
  }

  if (!value) {
    return "—";
  }

  return value;
}

interface UserMetaCardProps {
  user: AdminUser | null;
  isLoading: boolean;
  onEdit?: () => void;
}

export default function UserMetaCard({
  user,
  isLoading,
  onEdit,
}: UserMetaCardProps) {
  return (
    <div className="rounded-2xl border border-gray-200 p-5 dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col items-center gap-6 xl:flex-row min-w-0">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-gray-200 dark:border-gray-800 shrink-0">
            {isLoading ? (
              <span className="h-20 w-20 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700" />
            ) : (
              <UserAvatar
                name={user?.name || "User"}
                profilePicture={user?.profile_picture}
                size={80}
              />
            )}
          </div>
          <div className="order-3 xl:order-2">
            <h4 className="mb-2 text-center text-lg font-semibold text-gray-800 dark:text-white/90 xl:text-left">
              {displayValue(user?.name, isLoading)}
            </h4>
            <div className="flex flex-col items-center gap-1 text-center xl:flex-row xl:gap-3 xl:text-left">
              <p className="text-sm capitalize text-gray-500 dark:text-gray-400">
                {displayValue(user?.designation || user?.role, isLoading)}
              </p>
              <div className="hidden h-3.5 w-px bg-gray-300 dark:bg-gray-700 xl:block"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {displayValue(user?.city, isLoading)}
              </p>
            </div>
          </div>
        </div>
        {onEdit ? (
          <button
            onClick={onEdit}
            disabled={isLoading || !user}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-warning-500 px-4 py-2.5 text-sm font-medium text-white shadow-theme-xs transition-colors hover:bg-warning-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 sm:w-auto"
          >
            <svg
              className="fill-current shrink-0"
              width="16"
              height="16"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206ZM12.9698 3.84272C13.2627 3.54982 13.7376 3.54982 14.0305 3.84272L14.6934 4.50563C14.9863 4.79852 14.9863 5.2734 14.6934 5.56629L14.044 6.21573L12.3204 4.49215L12.9698 3.84272ZM11.2597 5.55281L5.6359 11.1766C5.53309 11.2794 5.46238 11.4099 5.43238 11.5522L5.01758 13.5185L6.98394 13.1037C7.1262 13.0737 7.25666 13.003 7.35947 12.9002L12.9833 7.27639L11.2597 5.55281Z"
                fill=""
              />
            </svg>
            Edit Profile
          </button>
        ) : (
          <Link
            href="/profile/edit"
            className={`flex w-full items-center justify-center gap-2 rounded-lg bg-warning-500 px-4 py-2.5 text-sm font-medium text-white shadow-theme-xs transition-colors hover:bg-warning-600 whitespace-nowrap shrink-0 sm:w-auto ${
              isLoading || !user ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <svg
              className="fill-current shrink-0"
              width="16"
              height="16"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206ZM12.9698 3.84272C13.2627 3.54982 13.7376 3.54982 14.0305 3.84272L14.6934 4.50563C14.9863 4.79852 14.9863 5.2734 14.6934 5.56629L14.044 6.21573L12.3204 4.49215L12.9698 3.84272ZM11.2597 5.55281L5.6359 11.1766C5.53309 11.2794 5.46238 11.4099 5.43238 11.5522L5.01758 13.5185L6.98394 13.1037C7.1262 13.0737 7.25666 13.003 7.35947 12.9002L12.9833 7.27639L11.2597 5.55281Z"
                fill=""
              />
            </svg>
            Edit Profile
          </Link>
        )}
      </div>
    </div>
  );
}
