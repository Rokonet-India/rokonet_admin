"use client";

import type { ActiveSession } from "@/types/activeSession";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import React from "react";

interface ActiveSessionsSectionProps {
  sessions: ActiveSession[];
}

export default function ActiveSessionsSection({
  sessions,
}: ActiveSessionsSectionProps) {
  if (!sessions.length) {
    return null;
  }

  return (
    <div className="border-t border-gray-200 px-4 py-5 dark:border-gray-800 md:px-6">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-white/90">
        <i className="fa-solid fa-desktop text-gray-500 dark:text-gray-400" />
        Active Sessions
        <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
          ({sessions.length})
        </span>
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-white/[0.05]">
        <div className="max-w-full overflow-x-auto">
          <Table>
            <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
              <TableRow>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-center text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  Device
                </TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-center text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  Login Time
                </TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-center text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  Elapsed
                </TableCell>
                <TableCell
                  isHeader
                  className="px-5 py-3 text-center text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  Expires At
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
              {sessions.map((session) => (
                <TableRow key={session.refresh_token_id}>
                  <TableCell className="px-5 py-4 text-center text-theme-sm text-gray-700 dark:text-gray-300">
                    {session.device_name}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-center text-theme-sm text-gray-700 dark:text-gray-300">
                    {session.login_time}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-center text-theme-sm text-gray-700 dark:text-gray-300">
                    {session.elapsed}
                  </TableCell>
                  <TableCell className="px-5 py-4 text-center text-theme-sm text-gray-700 dark:text-gray-300">
                    {session.expires_at}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
