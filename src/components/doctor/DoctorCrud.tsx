"use client";

import AdminListPageLayout, {
  filterSelectClass,
} from "@/components/common/AdminListPageLayout";
import AdminListPagination from "@/components/common/AdminListPagination";
import AdminListTable from "@/components/common/AdminListTable";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import TableRowActions from "@/components/common/TableRowActions";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import {
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { getAuthSession } from "@/services/authSession";
import {
  Doctor,
  deleteDoctor,
  fetchDoctorsList,
  getDoctorImageUrl,
} from "@/services/doctorsApi";
import { updateActiveStatus } from "@/services/commonApi";
import Image from "next/image";
import React, { useCallback, useEffect, useMemo, useState } from "react";

type DoctorSortKey =
  | "name"
  | "hospital"
  | "designation"
  | "city"
  | "connected_dr"
  | "connected_mr"
  | "status";

const cellClass =
  "px-4 py-3 text-center text-sm text-gray-700 dark:text-gray-300";

function StatusBadge({
  isActive,
  onClick,
  disabled = false,
}: {
  isActive: number;
  onClick: () => void;
  disabled?: boolean;
}) {
  const isActiveStatus = isActive === 1;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
      title={
        disabled
          ? "Updating status..."
          : `Click to mark as ${isActiveStatus ? "Inactive" : "Active"}`
      }
    >
      <Badge size="sm" color={isActiveStatus ? "success" : "error"}>
        {disabled ? "Updating..." : isActiveStatus ? "Active" : "Inactive"}
      </Badge>
    </button>
  );
}

function compareValues(
  aValue: string | number | null | undefined,
  bValue: string | number | null | undefined,
  direction: "asc" | "desc"
) {
  const a = aValue ?? "";
  const b = bValue ?? "";

  if (typeof a === "number" && typeof b === "number") {
    return direction === "asc" ? a - b : b - a;
  }

  const result = String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });

  return direction === "asc" ? result : -result;
}

function getDoctorSortValue(doctor: Doctor, key: DoctorSortKey) {
  switch (key) {
    case "name":
      return doctor.name;
    case "hospital":
      return doctor.clinic_name ?? "";
    case "designation":
      return doctor.designation ?? "";
    case "city":
      return doctor.city ?? "";
    case "connected_dr":
      return doctor.connected_doctors_count ?? 0;
    case "connected_mr":
      return doctor.connected_mr_count ?? 0;
    case "status":
      return doctor.is_active;
    default:
      return "";
  }
}

export default function DoctorCrud() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [doctorToDelete, setDoctorToDelete] = useState<Doctor | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [hospitalFilter, setHospitalFilter] = useState("all");
  const [designationFilter, setDesignationFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortKey, setSortKey] = useState<DoctorSortKey>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadDoctors = useCallback(async (isSilent = false) => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view doctors.");
      setIsLoading(false);
      return;
    }

    if (isSilent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError("");

    try {
      const data = await fetchDoctorsList(adminId, session.accessToken);
      setDoctors(data.data);
      setTotal(data.total ?? data.data.length);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load doctors."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const cityOptions = useMemo(() => {
    const cities = doctors
      .map((doctor) => doctor.city?.trim())
      .filter((city): city is string => Boolean(city));

    return Array.from(new Set(cities)).sort((a, b) => a.localeCompare(b));
  }, [doctors]);

  const hospitalOptions = useMemo(() => {
    const hospitals = doctors
      .map((doctor) => doctor.clinic_name?.trim())
      .filter((hospital): hospital is string => Boolean(hospital));

    return Array.from(new Set(hospitals)).sort((a, b) => a.localeCompare(b));
  }, [doctors]);

  const designationOptions = useMemo(() => {
    const designations = doctors
      .map((doctor) => doctor.designation?.trim())
      .filter((designation): designation is string => Boolean(designation));

    return Array.from(new Set(designations)).sort((a, b) => a.localeCompare(b));
  }, [doctors]);

  const activeCount = doctors.filter((doctor) => doctor.is_active === 1).length;
  const inactiveCount = doctors.length - activeCount;

  const filteredDoctors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const matchesSearch =
        !query ||
        [
          doctor.name,
          doctor.mobile,
          doctor.email,
          doctor.city,
          doctor.clinic_name,
          doctor.designation,
        ].some((field) => field?.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && doctor.is_active === 1) ||
        (statusFilter === "inactive" && doctor.is_active !== 1);

      const matchesCity =
        cityFilter === "all" ||
        doctor.city?.trim().toLowerCase() === cityFilter.toLowerCase();

      const matchesHospital =
        hospitalFilter === "all" ||
        doctor.clinic_name?.trim().toLowerCase() === hospitalFilter.toLowerCase();

      const matchesDesignation =
        designationFilter === "all" ||
        doctor.designation?.trim().toLowerCase() ===
          designationFilter.toLowerCase();

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCity &&
        matchesHospital &&
        matchesDesignation
      );
    });
  }, [doctors, searchQuery, statusFilter, cityFilter, hospitalFilter, designationFilter]);

  const sortedDoctors = useMemo(() => {
    const sorted = [...filteredDoctors];

    sorted.sort((a, b) =>
      compareValues(
        getDoctorSortValue(a, sortKey),
        getDoctorSortValue(b, sortKey),
        sortDirection
      )
    );

    return sorted;
  }, [filteredDoctors, sortKey, sortDirection]);

  const paginatedDoctors = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedDoctors.slice(start, start + pageSize);
  }, [sortedDoctors, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, cityFilter, hospitalFilter, designationFilter, pageSize]);

  const handleSort = (key: string) => {
    const nextKey = key as DoctorSortKey;

    if (sortKey === nextKey) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextKey);
    setSortDirection("asc");
  };

  const handleToggleStatus = async (doctor: Doctor) => {
    const session = getAuthSession();

    if (!session?.userId) {
      setError("Please sign in to update doctor status.");
      return;
    }

    const nextIsActive = doctor.is_active === 1 ? 0 : 1;

    setTogglingId(doctor.id);
    setError("");

    try {
      await updateActiveStatus(
        { user_id: doctor.id, is_active: nextIsActive },
        session.accessToken
      );

      setDoctors((current) =>
        current.map((item) =>
          item.id === doctor.id ? { ...item, is_active: nextIsActive } : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update doctor status."
      );
    } finally {
      setTogglingId(null);
    }
  };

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
    <>
      <AdminListPageLayout
        pageTitle="Doctor"
        createHref="/doctor/add"
        createLabel="Create Doctor"
        onRefresh={() => loadDoctors(true)}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        total={total}
        activeCount={activeCount}
        inactiveCount={inactiveCount}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        toolbarExtra={
          <>
            <select
              value={hospitalFilter}
              onChange={(event) => setHospitalFilter(event.target.value)}
              className={filterSelectClass}
            >
              <option value="all">All Hospitals</option>
              {hospitalOptions.map((hospital) => (
                <option key={hospital} value={hospital}>
                  {hospital}
                </option>
              ))}
            </select>
            <select
              value={cityFilter}
              onChange={(event) => setCityFilter(event.target.value)}
              className={filterSelectClass}
            >
              <option value="all">All Cities</option>
              {cityOptions.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <select
              value={designationFilter}
              onChange={(event) => setDesignationFilter(event.target.value)}
              className={filterSelectClass}
            >
              <option value="all">All Designations</option>
              {designationOptions.map((designation) => (
                <option key={designation} value={designation}>
                  {designation}
                </option>
              ))}
            </select>
          </>
        }
        error={
          error ? (
            <Alert variant="error" title="Unable to load doctors" message={error} />
          ) : undefined
        }
        footer={
          <AdminListPagination
            page={page}
            pageSize={pageSize}
            totalItems={sortedDoctors.length}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            isLoading={isLoading}
          />
        }
      >
        <AdminListTable
          columns={[
            { key: "sr_no", label: "Sr. No", align: "center" },
            { key: "name", label: "Name", sortable: true, align: "center" },
            { key: "hospital", label: "Hospital", sortable: true, align: "center" },
            {
              key: "designation",
              label: "Designation",
              sortable: true,
              align: "center",
            },
            { key: "city", label: "City", sortable: true, align: "center" },
            {
              key: "connected_dr",
              label: "Connected DR",
              sortable: true,
              align: "center",
            },
            {
              key: "connected_mr",
              label: "Connected MR",
              sortable: true,
              align: "center",
            },
            { key: "status", label: "Status", sortable: true, align: "center" },
            { key: "actions", label: "Actions", align: "center" },
          ]}
          colSpan={9}
          isLoading={isLoading}
          isEmpty={!isLoading && sortedDoctors.length === 0}
          loadingMessage="Loading doctors..."
          emptyMessage="No doctors found."
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
        >
          {paginatedDoctors.map((doctor, index) => {
            const imageUrl = getDoctorImageUrl(doctor.profile_picture);
            const serialNumber = (page - 1) * pageSize + index + 1;

            return (
              <TableRow key={doctor.id}>
                <TableCell className={cellClass}>{serialNumber}</TableCell>
                <TableCell className={cellClass}>
                  <div className="flex min-w-0 items-center justify-center gap-2">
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
                    <span className="truncate font-medium" title={doctor.name}>
                      {doctor.name}
                    </span>
                  </div>
                </TableCell>
                <TableCell className={cellClass}>{doctor.clinic_name ?? "-"}</TableCell>
                <TableCell className={cellClass}>
                  {doctor.designation ?? "-"}
                </TableCell>
                <TableCell className={cellClass}>{doctor.city ?? "-"}</TableCell>
                <TableCell className={cellClass}>
                  {doctor.connected_doctors_count ?? 0}
                </TableCell>
                <TableCell className={cellClass}>
                  {doctor.connected_mr_count ?? 0}
                </TableCell>
                <TableCell className={cellClass}>
                  <StatusBadge
                    isActive={doctor.is_active}
                    disabled={togglingId === doctor.id}
                    onClick={() => handleToggleStatus(doctor)}
                  />
                </TableCell>
                <TableCell className={cellClass}>
                  <div className="flex justify-center">
                    <TableRowActions
                      viewHref={`/doctor/${doctor.id}`}
                      editHref={`/doctor/${doctor.id}/edit`}
                      onDelete={() => setDoctorToDelete(doctor)}
                      deleteDisabled={deletingId === doctor.id}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </AdminListTable>
      </AdminListPageLayout>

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
    </>
  );
}
