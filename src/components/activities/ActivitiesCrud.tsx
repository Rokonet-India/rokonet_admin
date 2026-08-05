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
  Activity,
  deleteActivity,
  fetchActivitiesList,
  getActivityImageUrl,
} from "@/services/activitiesApi";
import { updateActiveStatus } from "@/services/commonApi";
import Image from "next/image";
import React, { useCallback, useEffect, useMemo, useState } from "react";

type ActivitySortKey =
  | "title"
  | "city"
  | "created_by"
  | "create_on"
  | "interested_count"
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

function getActivitySortValue(activity: Activity, key: ActivitySortKey) {
  switch (key) {
    case "title":
      return activity.title || activity.name || "";
    case "city":
      return activity.city ?? "";
    case "created_by":
      return activity.created_by ?? "";
    case "create_on":
      return activity.create_on || activity.created_on || "";
    case "interested_count":
      return activity.interested_count ?? 0;
    case "status":
      return activity.is_active;
    default:
      return "";
  }
}

export default function ActivitiesCrud() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [activityToDelete, setActivityToDelete] = useState<Activity | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState<ActivitySortKey>("title");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadActivities = useCallback(async (isSilent = false) => {
    const session = getAuthSession();
    const adminId = session?.userId || 25;

    if (isSilent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError("");

    try {
      const data = await fetchActivitiesList(
        adminId,
        session?.accessToken,
        page,
        pageSize
      );
      setActivities(data.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load activities."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const cityOptions = useMemo(() => {
    const cities = activities
      .map((act) => act.city?.trim())
      .filter((city): city is string => Boolean(city));

    return Array.from(new Set(cities)).sort((a, b) => a.localeCompare(b));
  }, [activities]);

  const activeCount = activities.filter((act) => act.is_active === 1).length;
  const inactiveCount = activities.length - activeCount;

  const filteredActivities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return activities.filter((act) => {
      const matchesSearch =
        !query ||
        [act.title, act.name, act.city, act.created_by].some((field) =>
          field?.toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && act.is_active === 1) ||
        (statusFilter === "inactive" && act.is_active !== 1);

      const matchesCity =
        cityFilter === "all" ||
        act.city?.trim().toLowerCase() === cityFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesCity;
    });
  }, [activities, searchQuery, statusFilter, cityFilter]);

  const sortedActivities = useMemo(() => {
    const sorted = [...filteredActivities];

    sorted.sort((a, b) =>
      compareValues(
        getActivitySortValue(a, sortKey),
        getActivitySortValue(b, sortKey),
        sortDirection
      )
    );

    return sorted;
  }, [filteredActivities, sortKey, sortDirection]);

  const paginatedActivities = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedActivities.slice(start, start + pageSize);
  }, [sortedActivities, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, cityFilter, pageSize]);

  const handleToggleStatus = async (activity: Activity) => {
    const session = getAuthSession();

    if (!session?.userId) {
      setError("Please sign in to update activity status.");
      return;
    }

    const nextIsActive = activity.is_active === 1 ? 0 : 1;

    setTogglingId(activity.id);
    setError("");

    try {
      await updateActiveStatus(
        { user_id: activity.id, is_active: nextIsActive },
        session.accessToken
      );

      setActivities((current) =>
        current.map((item) =>
          item.id === activity.id ? { ...item, is_active: nextIsActive } : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update activity status."
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteActivity = async () => {
    if (!activityToDelete) {
      return;
    }

    const activity = activityToDelete;
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to delete activities.");
      setActivityToDelete(null);
      return;
    }

    setDeletingId(activity.id);
    setError("");

    try {
      await deleteActivity(
        { admin_id: adminId, user_id: activity.id },
        session.accessToken
      );
      setActivityToDelete(null);
      await loadActivities();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete activity."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <AdminListPageLayout
        pageTitle="Activities"
        createHref="/activities/add"
        createLabel="Create Activity"
        onRefresh={() => loadActivities(true)}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        total={activities.length}
        activeCount={activeCount}
        inactiveCount={inactiveCount}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        toolbarExtra={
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
        }
        error={
          error ? (
            <Alert
              variant="error"
              title="Unable to load activities"
              message={error}
            />
          ) : undefined
        }
        footer={
          <AdminListPagination
            page={page}
            pageSize={pageSize}
            totalItems={sortedActivities.length}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            isLoading={isLoading}
          />
        }
      >
        <AdminListTable
          columns={[
            { key: "sr_no", label: "Sr. No", align: "center" },
            { key: "title", label: "Title", sortable: true, align: "center" },
            { key: "city", label: "City", sortable: true, align: "center" },
            {
              key: "created_by",
              label: "Created By",
              sortable: true,
              align: "center",
            },
            {
              key: "interested_count",
              label: "Interested Count",
              sortable: true,
              align: "center",
            },
            { key: "status", label: "Status", sortable: true, align: "center" },
            { key: "actions", label: "Actions", align: "center" },
          ]}
          colSpan={7}
          isLoading={isLoading}
          isEmpty={!isLoading && sortedActivities.length === 0}
          loadingMessage="Loading activities..."
          emptyMessage="No activities found."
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
          {paginatedActivities.map((act, index) => {
            const imageUrl = getActivityImageUrl(act.image_url || act.profile_picture);
            const serialNumber = (page - 1) * pageSize + index + 1;
            const displayTitle = act.title || act.name || "Activity";

            return (
              <TableRow key={act.id}>
                <TableCell className={centeredCellClass}>
                  {serialNumber}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <div className="flex min-w-0 items-center justify-center gap-2">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={displayTitle}
                        width={32}
                        height={32}
                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-medium text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
                        {displayTitle.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="truncate font-medium" title={displayTitle}>
                      {displayTitle}
                    </span>
                  </div>
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {act.city ?? "-"}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {act.created_by ?? "-"}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {act.interested_count ?? 0}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <StatusBadge
                    isActive={act.is_active}
                    disabled={togglingId === act.id}
                    onClick={() => handleToggleStatus(act)}
                  />
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <div className="flex justify-center">
                    <TableRowActions
                      viewHref={`/activities/${act.id}`}
                      editHref={`/activities/${act.id}/edit`}
                      onDelete={() => setActivityToDelete(act)}
                      deleteDisabled={deletingId === act.id}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </AdminListTable>
      </AdminListPageLayout>

      <ConfirmDialog
        isOpen={Boolean(activityToDelete)}
        title="Are You Sure You Want to Delete?"
        message={
          activityToDelete
            ? `This will permanently delete "${activityToDelete.title || activityToDelete.name}".`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setActivityToDelete(null)}
        onConfirm={handleDeleteActivity}
        isConfirmLoading={deletingId !== null}
      />
    </>
  );
}
