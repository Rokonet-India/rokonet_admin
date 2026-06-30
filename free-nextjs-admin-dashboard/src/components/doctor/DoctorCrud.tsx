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
import {
  Doctor,
  deleteDoctor,
  fetchDoctorsList,
  getDoctorImageUrl,
} from "@/services/doctorsApi";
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

export default function DoctorCrud() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [doctorToDelete, setDoctorToDelete] = useState<Doctor | null>(null);

  const loadDoctors = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view doctors.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchDoctorsList(adminId, session.accessToken);
      setDoctors(data.data);
      setTotal(data.total);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load doctors."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const handleDeleteDoctor = async () => {
    if (!doctorToDelete) {
      return;
    }

    const doctor = doctorToDelete;
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to delete doctors.");
      setDoctorToDelete(null);
      return;
    }

    setDeletingId(doctor.id);
    setError("");

    try {
      await deleteDoctor(
        { admin_id: adminId, user_id: doctor.id },
        session.accessToken
      );
      setDoctorToDelete(null);
      await loadDoctors();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete doctor.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageBreadcrumb pageTitle="Doctor" showTitle={false} />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            Doctor
          </h2>
        </div>

        <div className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6">
          {error && (
            <Alert variant="error" title="Unable to load doctors" message={error} />
          )}

          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isLoading
                ? "Loading doctors..."
                : `${total} doctor${total === 1 ? "" : "s"} listed`}
            </p>
            <Link href="/doctor/add">
              <Button size="sm">Add Doctor</Button>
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
                      Clinic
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
                        Loading doctors...
                      </TableCell>
                    </TableRow>
                  ) : doctors.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
                      >
                        No doctors found. Click &quot;Add Doctor&quot; to create
                        one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    doctors.map((doctor) => {
                      const imageUrl = getDoctorImageUrl(doctor.profile_picture);

                      return (
                        <TableRow key={doctor.id}>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <div className="flex min-w-0 items-center gap-2">
                              {imageUrl ? (
                                <Image
                                  src={imageUrl}
                                  alt={doctor.name}
                                  width={32}
                                  height={32}
                                  className="h-8 w-8 shrink-0 rounded-full object-cover"
                                  unoptimized
                                />
                              ) : (
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                  {doctor.name.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <span className="truncate" title={doctor.name}>
                                {doctor.name}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <span className="truncate block" title={doctor.mobile}>
                              {doctor.mobile}
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <span
                              className="truncate block"
                              title={doctor.email ?? "-"}
                            >
                              {doctor.email ?? "-"}
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <span
                              className="truncate block"
                              title={doctor.designation ?? "-"}
                            >
                              {doctor.designation ?? "-"}
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <span
                              className="truncate block"
                              title={doctor.clinic_name ?? "-"}
                            >
                              {doctor.clinic_name ?? "-"}
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <span className="truncate block" title={doctor.city ?? "-"}>
                              {doctor.city ?? "-"}
                            </span>
                          </TableCell>
                          <TableCell className="px-2 py-3">
                            <StatusBadge isActive={doctor.is_active} />
                          </TableCell>
                          <TableCell className="px-2 py-3 overflow-visible">
                            <TableRowActions
                              editHref={`/doctor/${doctor.id}/edit`}
                              viewHref={`/doctor/${doctor.id}`}
                              onDelete={() => setDoctorToDelete(doctor)}
                              deleteDisabled={deletingId === doctor.id}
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
        isOpen={Boolean(doctorToDelete)}
        title="Are You Sure You Want to Delete?"
        message={
          doctorToDelete
            ? `This will permanently delete "${doctorToDelete.name}".`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setDoctorToDelete(null)}
        onConfirm={handleDeleteDoctor}
        isConfirmLoading={deletingId !== null}
      />
    </div>
  );
}
