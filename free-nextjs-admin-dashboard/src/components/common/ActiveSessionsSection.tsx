"use client";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import Alert from "@/components/ui/alert/Alert";
import { formatDisplayDate } from "@/utils/dateUtils";
import { getAuthSession } from "@/services/authSession";
import { logoutDeviceSession } from "@/services/sessionApi";
import type { ActiveSession } from "@/types/activeSession";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import React, { useEffect, useState } from "react";

interface ActiveSessionsSectionProps {
  userId: number;
  sessions: ActiveSession[];
  onSessionsChange?: (sessions: ActiveSession[]) => void;
}

export default function ActiveSessionsSection({
  userId,
  sessions: initialSessions,
  onSessionsChange,
}: ActiveSessionsSectionProps) {
  const [sessions, setSessions] = useState(initialSessions);
  const [sessionToEnd, setSessionToEnd] = useState<ActiveSession | null>(null);
  const [isEnding, setIsEnding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setSessions(initialSessions);
  }, [initialSessions]);

  if (!sessions.length && !sessionToEnd) {
    return null;
  }

  const updateSessions = (updatedSessions: ActiveSession[]) => {
    setSessions(updatedSessions);
    onSessionsChange?.(updatedSessions);
  };

  const handleConfirmEndSession = async () => {
    if (!sessionToEnd) {
      return;
    }

    const authSession = getAuthSession();
    const adminId = authSession?.userId;

    if (!adminId) {
      setError("Please sign in to end session.");
      return;
    }

    setIsEnding(true);
    setError("");

    try {
      await logoutDeviceSession({
        admin_id: adminId,
        user_id: userId,
        device_id: sessionToEnd.device_id,
      });

      const updatedSessions = sessions.filter(
        (session) => session.device_id !== sessionToEnd.device_id
      );
      updateSessions(updatedSessions);
      setSessionToEnd(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to end device session."
      );
    } finally {
      setIsEnding(false);
    }
  };

  return (
    <>
      <div className="border-t border-gray-200 px-4 py-5 dark:border-gray-800 md:px-6">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-white/90">
          <i className="fa-solid fa-desktop text-gray-500 dark:text-gray-400" />
          Active Sessions
          <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
            ({sessions.length})
          </span>
        </div>

        {error ? (
          <div className="mb-4">
            <Alert variant="error" title="Unable to end session" message={error} />
          </div>
        ) : null}

        {sessions.length ? (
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
                      IP Address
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
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-center text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Action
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
                        {session.ip_address ?? "-"}
                      </TableCell>
                      <TableCell className="px-5 py-4 text-center text-theme-sm text-gray-700 dark:text-gray-300">
                        {formatDisplayDate(session.login_time)}
                      </TableCell>
                      <TableCell className="px-5 py-4 text-center text-theme-sm text-gray-700 dark:text-gray-300">
                        {session.elapsed}
                      </TableCell>
                      <TableCell className="px-5 py-4 text-center text-theme-sm text-gray-700 dark:text-gray-300">
                        {formatDisplayDate(session.expires_at)}
                      </TableCell>
                      <TableCell className="px-5 py-4 text-center text-theme-sm">
                        <button
                          type="button"
                          onClick={() => {
                            setError("");
                            setSessionToEnd(session);
                          }}
                          disabled={isEnding}
                          className="inline-flex items-center gap-2 rounded-lg bg-error-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-error-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <i className="fa-solid fa-right-from-bracket" />
                          End Session
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        isOpen={Boolean(sessionToEnd)}
        title="Are You Sure You Want to Logout?"
        message={
          sessionToEnd
            ? `This will end the active session on ${sessionToEnd.device_name}.`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Logout"
        variant="danger"
        onCancel={() => {
          if (!isEnding) {
            setSessionToEnd(null);
          }
        }}
        onConfirm={handleConfirmEndSession}
        isConfirmLoading={isEnding}
      />
    </>
  );
}
