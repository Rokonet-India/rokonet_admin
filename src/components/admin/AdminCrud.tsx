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
import { TableCell, TableRow } from "@/components/ui/table";
import { getAuthSession } from "@/services/authSession";
import {
  AdminListItem,
  deleteAdmin,
  fetchAdminsList,
  getAdminImageUrl,
  normalizeAdminIsActive,
} from "@/services/adminsApi";
import { updateActiveStatus } from "@/services/commonApi";
import Image from "next/image";
import React, { useCallback, useEffect, useMemo, useState } from "react";

type AdminSortKey = "name" | "mobile" | "email" | "role" | "status";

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

function getAdminSortValue(admin: AdminListItem, key: AdminSortKey) {
  switch (key) {
    case "name":
      return admin.name;
    case "mobile":
      return admin.mobile;
    case "email":
      return admin.email ?? "";
    case "role":
      return admin.role;
    case "status":
      return normalizeAdminIsActive(admin.is_active);
    default:
      return "";
  }
}

export default function AdminCrud() {
  const [admins, setAdmins] = useState<AdminListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [adminToDelete, setAdminToDelete] = useState<AdminListItem | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState<AdminSortKey>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const loadAdmins = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view admins.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchAdminsList({
        adminId,
        page,
        pageSize,
      });
      setAdmins(data.data);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admins.");
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  const roleOptions = useMemo(() => {
    return Array.from(new Set(admins.map((admin) => admin.role))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [admins]);

  const activeCount = admins.filter(
    (admin) => normalizeAdminIsActive(admin.is_active) === 1
  ).length;
  const inactiveCount = admins.length - activeCount;

  const filteredAdmins = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return admins.filter((admin) => {
      const isActive = normalizeAdminIsActive(admin.is_active);

      const matchesSearch =
        !query ||
        [admin.name, admin.mobile, admin.email, admin.role].some((field) =>
          field?.toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isActive === 1) ||
        (statusFilter === "inactive" && isActive !== 1);

      const matchesRole =
        roleFilter === "all" ||
        admin.role.trim().toLowerCase() === roleFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [admins, searchQuery, statusFilter, roleFilter]);

  const sortedAdmins = useMemo(() => {
    const sorted = [...filteredAdmins];

    sorted.sort((a, b) =>
      compareValues(
        getAdminSortValue(a, sortKey),
        getAdminSortValue(b, sortKey),
        sortDirection
      )
    );

    return sorted;
  }, [filteredAdmins, sortKey, sortDirection]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, roleFilter, pageSize]);

  const handleToggleStatus = async (admin: AdminListItem) => {
    const session = getAuthSession();

    if (!session?.userId) {
      setError("Please sign in to update admin status.");
      return;
    }

    const currentIsActive = normalizeAdminIsActive(admin.is_active);
    const nextIsActive = currentIsActive === 1 ? 0 : 1;

    setTogglingId(admin.id);
    setError("");

    try {
      await updateActiveStatus(
        { user_id: admin.id, is_active: nextIsActive },
        session.accessToken
      );

      setAdmins((current) =>
        current.map((item) =>
          item.id === admin.id
            ? { ...item, is_active: nextIsActive === 1 }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update admin status."
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!adminToDelete) {
      return;
    }

    const admin = adminToDelete;
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to delete admins.");
      setAdminToDelete(null);
      return;
    }

    setDeletingId(admin.id);
    setError("");

    try {
      await deleteAdmin(
        { admin_id: adminId, user_id: admin.id },
        session.accessToken
      );
      setAdminToDelete(null);
      await loadAdmins();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete admin.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <AdminListPageLayout
        pageTitle="Admins"
        createHref="/admins/add"
        createLabel="Create Admin"
        onRefresh={loadAdmins}
        isLoading={isLoading}
        total={total}
        activeCount={activeCount}
        inactiveCount={inactiveCount}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        toolbarExtra={
          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className={filterSelectClass}
          >
            <option value="all">All Roles</option>
            {roleOptions.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        }
        error={
          error ? (
            <Alert variant="error" title="Unable to load admins" message={error} />
          ) : undefined
        }
        footer={
          <AdminListPagination
            page={page}
            pageSize={pageSize}
            totalItems={total}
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
            { key: "mobile", label: "Mobile", sortable: true, align: "center" },
            { key: "email", label: "Email", sortable: true, align: "center" },
            { key: "role", label: "Role", sortable: true, align: "center" },
            { key: "status", label: "Status", sortable: true, align: "center" },
            { key: "actions", label: "Actions", align: "center" },
          ]}
          colSpan={7}
          isLoading={isLoading}
          isEmpty={!isLoading && sortedAdmins.length === 0}
          loadingMessage="Loading admins..."
          emptyMessage="No admins found."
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
          {sortedAdmins.map((admin, index) => {
            const imageUrl = getAdminImageUrl(admin.image);
            const serialNumber = (page - 1) * pageSize + index + 1;
            const isActive = normalizeAdminIsActive(admin.is_active);

            return (
              <TableRow key={admin.id}>
                <TableCell className={centeredCellClass}>
                  {serialNumber}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <div className="flex min-w-0 items-center justify-center gap-2">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={admin.name}
                        width={32}
                        height={32}
                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                        {admin.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="truncate font-medium" title={admin.name}>
                      {admin.name}
                    </span>
                  </div>
                </TableCell>
                <TableCell className={centeredCellClass}>{admin.mobile}</TableCell>
                <TableCell className={centeredCellClass}>
                  {admin.email ?? "-"}
                </TableCell>
                <TableCell className={centeredCellClass}>{admin.role}</TableCell>
                <TableCell className={centeredCellClass}>
                  <StatusBadge
                    isActive={isActive}
                    disabled={togglingId === admin.id}
                    onClick={() => handleToggleStatus(admin)}
                  />
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <div className="flex justify-center">
                    <TableRowActions
                      viewHref={`/admins/${admin.id}`}
                      editHref={`/admins/${admin.id}/edit`}
                      onDelete={() => setAdminToDelete(admin)}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </AdminListTable>
      </AdminListPageLayout>

      <ConfirmDialog
        isOpen={Boolean(adminToDelete)}
        title="Are You Sure You Want to Delete?"
        message={
          adminToDelete
            ? `This will permanently delete "${adminToDelete.name}".`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setAdminToDelete(null)}
        onConfirm={handleDeleteAdmin}
        isConfirmLoading={deletingId !== null}
      />
    </>
  );
}
