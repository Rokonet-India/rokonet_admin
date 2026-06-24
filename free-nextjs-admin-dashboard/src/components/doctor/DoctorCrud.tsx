"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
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
            <div className="max-w-full overflow-x-auto">
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Name
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Mobile
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Email
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Designation
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Clinic
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      City
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Status
                    </TableCell>
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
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
                          <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            <div className="flex items-center gap-3">
                              {imageUrl ? (
                                <Image
                                  src={imageUrl}
                                  alt={doctor.name}
                                  width={36}
                                  height={36}
                                  className="h-9 w-9 rounded-full object-cover"
                                  unoptimized
                                />
                              ) : (
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                                  {doctor.name.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <span>{doctor.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            {doctor.mobile}
                          </TableCell>
                          <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            {doctor.email ?? "-"}
                          </TableCell>
                          <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            {doctor.designation ?? "-"}
                          </TableCell>
                          <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            {doctor.clinic_name ?? "-"}
                          </TableCell>
                          <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                            {doctor.city ?? "-"}
                          </TableCell>
                          <TableCell className="px-5 py-4">
                            <StatusBadge isActive={doctor.is_active} />
                          </TableCell>
                          <TableCell className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <Link href={`/doctor/${doctor.id}`}>
                                <Button size="sm" variant="outline">
                                  View
                                </Button>
                              </Link>
                              <Link href={`/doctor/${doctor.id}/edit`}>
                                <Button size="sm" variant="outline">
                                  Edit
                                </Button>
                              </Link>
                            </div>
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
    </div>
  );
}
