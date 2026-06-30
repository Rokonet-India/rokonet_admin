"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import TableRowActions from "@/components/common/TableRowActions";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAuthSession } from "@/services/authSession";
import { MR, deleteMR, fetchMRsList, getMRImageUrl } from "@/services/mrsApi";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";

function StatusBadge({ isActive }: { isActive: number }) {
  return (
    <Badge size="sm" color={isActive === 1 ? "success" : "error"}>
      {isActive === 1 ? "Active" : "Inactive"}
    </Badge>
  );
}

export default function MRCrud() {
  const [mrs, setMRs] = useState<MR[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [mrToDelete, setMrToDelete] = useState<MR | null>(null);

  const loadMRs = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view MRs.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchMRsList(adminId, session.accessToken);
      setMRs(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load MRs.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMRs();
  }, [loadMRs]);

  const handleDeleteMR = async () => {
    if (!mrToDelete) {
      return;
    }

    const mr = mrToDelete;
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to delete MRs.");
      setMrToDelete(null);
      return;
    }

    setDeletingId(mr.id);
    setError("");

    try {
      await deleteMR({ admin_id: adminId, user_id: mr.id }, session.accessToken);
      setMrToDelete(null);
      await loadMRs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete MR.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageBreadcrumb pageTitle="MR" showTitle={false} />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            MR
          </h2>
        </div>

        <div className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6">
          {error && (
            <Alert variant="error" title="Unable to load MRs" message={error} />
          )}

          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isLoading
                ? "Loading MRs..."
                : `${mrs.length} MR${mrs.length === 1 ? "" : "s"} listed`}
            </p>
            <Link href="/mr/add">
              <Button size="sm">Add MR</Button>
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-white/[0.05]">
            <div className="w-full">
              <Table className="table-fixed w-full">
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    <TableCell
                      isHeader
                      className="w-[16%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Name
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[11%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Mobile
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[16%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Email
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[12%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Designation
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[12%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Headquarters
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[10%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      City
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[8%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Status
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[14%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {isLoading ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
                      >
                        Loading MRs...
                      </TableCell>
                    </TableRow>
                  ) : mrs.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
                      >
                        No MRs found. Click &quot;Add MR&quot; to create one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    mrs.map((mr) => {
                      const imageUrl = getMRImageUrl(mr.profile_picture);

                      return (
                        <TableRow key={mr.id}>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <div className="flex min-w-0 items-center gap-2">
                              {imageUrl ? (
                                <Image
                                  src={imageUrl}
                                  alt={mr.name}
                                  width={32}
                                  height={32}
                                  className="h-8 w-8 shrink-0 rounded-full object-cover"
                                  unoptimized
                                />
                              ) : (
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                  {mr.name.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <span className="truncate" title={mr.name}>
                                {mr.name}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <span className="truncate block" title={mr.mobile}>
                              {mr.mobile}
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <span className="truncate block" title={mr.email ?? "-"}>
                              {mr.email ?? "-"}
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <span
                              className="truncate block"
                              title={mr.designation ?? "-"}
                            >
                              {mr.designation ?? "-"}
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <span
                              className="truncate block"
                              title={mr.headquarters ?? "-"}
                            >
                              {mr.headquarters ?? "-"}
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <span className="truncate block" title={mr.city ?? "-"}>
                              {mr.city ?? "-"}
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-3">
                            <StatusBadge isActive={mr.is_active} />
                          </TableCell>
                          <TableCell className="px-2 py-3 overflow-visible">
                            <TableRowActions
                              editHref={`/mr/${mr.id}/edit`}
                              viewHref={`/mr/${mr.id}`}
                              onDelete={() => setMrToDelete(mr)}
                              deleteDisabled={deletingId === mr.id}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(mrToDelete)}
        title="Are You Sure You Want to Delete?"
        message={
          mrToDelete
            ? `This will permanently delete "${mrToDelete.name}".`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setMrToDelete(null)}
        onConfirm={handleDeleteMR}
        isConfirmLoading={deletingId !== null}
      />
    </div>
  );
}
