"use client";

import AdminListPageLayout, {
  filterSelectClass,
} from "@/components/common/AdminListPageLayout";
import AdminListPagination from "@/components/common/AdminListPagination";
import AdminListTable from "@/components/common/AdminListTable";
import {
  centeredCellClass,
  compareValues,
  handleSortChange,
} from "@/components/common/adminListUtils";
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
  MR,
  deleteMR,
  fetchMRsList,
  getMRImageUrl,
} from "@/services/mrsApi";
import { updateActiveStatus } from "@/services/commonApi";
import Image from "next/image";
import React, { useCallback, useEffect, useMemo, useState } from "react";

type MRSortKey =
  | "name"
  | "company"
  | "designation"
  | "city"
  | "connected_dr"
  | "connected_mr"
  | "status";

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

function getMRSortValue(mr: MR, key: MRSortKey) {
  switch (key) {
    case "name":
      return mr.name;
    case "company":
      return mr.company_name ?? mr.company ?? "";
    case "designation":
      return mr.designation ?? "";
    case "city":
      return mr.city ?? "";
    case "connected_dr":
      return mr.connected_doctors_count ?? 0;
    case "connected_mr":
      return mr.connected_mr_count ?? 0;
    case "status":
      return mr.is_active;
    default:
      return "";
  }
}

export default function MRCrud() {
  const [mrs, setMRs] = useState<MR[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [mrToDelete, setMrToDelete] = useState<MR | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [designationFilter, setDesignationFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortKey, setSortKey] = useState<MRSortKey>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadMRs = useCallback(async (isSilent = false) => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view MRs.");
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
      const data = await fetchMRsList(adminId, session.accessToken);
      setMRs(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load MRs.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMRs();
  }, [loadMRs]);

  const cityOptions = useMemo(() => {
    const cities = mrs
      .map((mr) => mr.city?.trim())
      .filter((city): city is string => Boolean(city));

    return Array.from(new Set(cities)).sort((a, b) => a.localeCompare(b));
  }, [mrs]);

  const companyOptions = useMemo(() => {
    const companies = mrs
      .map((mr) => (mr.company_name || mr.company)?.trim())
      .filter((company): company is string => Boolean(company));

    return Array.from(new Set(companies)).sort((a, b) => a.localeCompare(b));
  }, [mrs]);

  const designationOptions = useMemo(() => {
    const designations = mrs
      .map((mr) => mr.designation?.trim())
      .filter((designation): designation is string => Boolean(designation));

    return Array.from(new Set(designations)).sort((a, b) => a.localeCompare(b));
  }, [mrs]);

  const activeCount = mrs.filter((mr) => mr.is_active === 1).length;
  const inactiveCount = mrs.length - activeCount;

  const filteredMRs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return mrs.filter((mr) => {
      const mrCompany = mr.company_name || mr.company;
      const matchesSearch =
        !query ||
        [
          mr.name,
          mr.mobile,
          mr.email,
          mrCompany,
          mr.city,
          mr.headquarters,
          mr.designation,
        ].some((field) => field?.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && mr.is_active === 1) ||
        (statusFilter === "inactive" && mr.is_active !== 1);

      const matchesCity =
        cityFilter === "all" ||
        mr.city?.trim().toLowerCase() === cityFilter.toLowerCase();

      const matchesCompany =
        companyFilter === "all" ||
        mrCompany?.trim().toLowerCase() === companyFilter.toLowerCase();

      const matchesDesignation =
        designationFilter === "all" ||
        mr.designation?.trim().toLowerCase() ===
          designationFilter.toLowerCase();

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCity &&
        matchesCompany &&
        matchesDesignation
      );
    });
  }, [mrs, searchQuery, statusFilter, cityFilter, companyFilter, designationFilter]);

  const sortedMRs = useMemo(() => {
    const sorted = [...filteredMRs];

    sorted.sort((a, b) =>
      compareValues(
        getMRSortValue(a, sortKey),
        getMRSortValue(b, sortKey),
        sortDirection
      )
    );

    return sorted;
  }, [filteredMRs, sortKey, sortDirection]);

  const paginatedMRs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedMRs.slice(start, start + pageSize);
  }, [sortedMRs, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, cityFilter, companyFilter, designationFilter, pageSize]);

  const handleToggleStatus = async (mr: MR) => {
    const session = getAuthSession();

    if (!session?.userId) {
      setError("Please sign in to update MR status.");
      return;
    }

    const nextIsActive = mr.is_active === 1 ? 0 : 1;

    setTogglingId(mr.id);
    setError("");

    try {
      await updateActiveStatus(
        { user_id: mr.id, is_active: nextIsActive },
        session.accessToken
      );

      setMRs((current) =>
        current.map((item) =>
          item.id === mr.id ? { ...item, is_active: nextIsActive } : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update MR status."
      );
    } finally {
      setTogglingId(null);
    }
  };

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
    <>
      <AdminListPageLayout
        pageTitle="MR"
        createHref="/mr/add"
        createLabel="Create MR"
        onRefresh={() => loadMRs(true)}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        total={mrs.length}
        activeCount={activeCount}
        inactiveCount={inactiveCount}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        toolbarExtra={
          <>
            <select
              value={companyFilter}
              onChange={(event) => setCompanyFilter(event.target.value)}
              className={filterSelectClass}
            >
              <option value="all">All Companies</option>
              {companyOptions.map((company) => (
                <option key={company} value={company}>
                  {company}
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
            <Alert variant="error" title="Unable to load MRs" message={error} />
          ) : undefined
        }
        footer={
          <AdminListPagination
            page={page}
            pageSize={pageSize}
            totalItems={sortedMRs.length}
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
            { key: "company", label: "Company", sortable: true, align: "center" },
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
          isEmpty={!isLoading && sortedMRs.length === 0}
          loadingMessage="Loading MRs..."
          emptyMessage="No MRs found."
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={(key) =>
            handleSortChange(
              sortKey,
              sortDirection,
              key,
              setSortKey,
              setSortDirection
            )
          }
        >
          {paginatedMRs.map((mr, index) => {
            const imageUrl = getMRImageUrl(mr.profile_picture);
            const serialNumber = (page - 1) * pageSize + index + 1;

            return (
              <TableRow key={mr.id}>
                <TableCell className={centeredCellClass}>
                  {serialNumber}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <div className="flex min-w-0 items-center justify-center gap-2">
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
                    <span className="truncate font-medium" title={mr.name}>
                      {mr.name}
                    </span>
                  </div>
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {mr.company_name ?? mr.company ?? "-"}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {mr.designation ?? "-"}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {mr.city ?? "-"}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {mr.connected_doctors_count ?? 0}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {mr.connected_mr_count ?? 0}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <StatusBadge
                    isActive={mr.is_active}
                    disabled={togglingId === mr.id}
                    onClick={() => handleToggleStatus(mr)}
                  />
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <div className="flex justify-center">
                    <TableRowActions
                      viewHref={`/mr/${mr.id}`}
                      editHref={`/mr/${mr.id}/edit`}
                      onDelete={() => setMrToDelete(mr)}
                      deleteDisabled={deletingId === mr.id}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </AdminListTable>
      </AdminListPageLayout>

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
    </>
  );
}
