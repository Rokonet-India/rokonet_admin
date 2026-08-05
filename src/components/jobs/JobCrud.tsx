"use client";

import AdminListPageLayout, {
  filterSelectClass,
} from "@/components/common/AdminListPageLayout";
import AdminListPagination from "@/components/common/AdminListPagination";
import AdminListTable from "@/components/common/AdminListTable";
import {
  centeredCellClass,
  ClickableStatusBadge,
  compareValues,
  handleSortChange,
  toggleStatusFilter,
} from "@/components/common/adminListUtils";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import TableRowActions from "@/components/common/TableRowActions";
import Alert from "@/components/ui/alert/Alert";
import { TableCell, TableRow } from "@/components/ui/table";
import { getAuthSession } from "@/services/authSession";
import {
  JobListItem,
  deleteJob,
  fetchJobsList,
  normalizeJobIsActive,
} from "@/services/jobsApi";
import React, { useCallback, useEffect, useMemo, useState } from "react";

type JobSortKey = "title" | "company" | "location" | "status";

function getJobSortValue(job: JobListItem, key: JobSortKey) {
  switch (key) {
    case "title":
      return job.title;
    case "company":
      return job.company;
    case "location":
      return job.location ?? "";
    case "status":
      return normalizeJobIsActive(job.is_active);
    default:
      return "";
  }
}

export default function JobCrud() {
  const [jobs, setJobs] = useState<JobListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [jobToDelete, setJobToDelete] = useState<JobListItem | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState<JobSortKey>("title");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadJobs = useCallback(async (isSilent = false) => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view jobs.");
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
      const data = await fetchJobsList({
        adminId,
        page,
        pageSize,
      });
      setJobs(data.data);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const locationOptions = useMemo(() => {
    const locations = jobs
      .map((job) => job.location?.trim())
      .filter((location): location is string => Boolean(location));

    return Array.from(new Set(locations)).sort((a, b) => a.localeCompare(b));
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return jobs.filter((job) => {
      const isActive = normalizeJobIsActive(job.is_active);

      const matchesSearch =
        !query ||
        [job.title, job.company, job.location].some((field) =>
          field?.toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isActive === 1) ||
        (statusFilter === "inactive" && isActive !== 1);

      const matchesLocation =
        locationFilter === "all" ||
        job.location?.trim().toLowerCase() === locationFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesLocation;
    });
  }, [jobs, searchQuery, statusFilter, locationFilter]);

  const sortedJobs = useMemo(() => {
    const sorted = [...filteredJobs];

    sorted.sort((a, b) =>
      compareValues(
        getJobSortValue(a, sortKey),
        getJobSortValue(b, sortKey),
        sortDirection
      )
    );

    return sorted;
  }, [filteredJobs, sortKey, sortDirection]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, locationFilter, pageSize]);

  const activeCount = jobs.filter(
    (job) => normalizeJobIsActive(job.is_active) === 1
  ).length;
  const inactiveCount = jobs.length - activeCount;

  const closeDeleteDialog = () => {
    if (deletingId !== null) {
      return;
    }

    setShowDeleteDialog(false);
    setJobToDelete(null);
  };

  const openDeleteDialog = (job: JobListItem) => {
    setError("");
    setJobToDelete(job);
    setShowDeleteDialog(true);
  };

  const handleDeleteJob = async () => {
    if (!jobToDelete) {
      return;
    }

    const job = jobToDelete;
    const session = getAuthSession();

    if (!session?.userId) {
      setError("Please sign in to delete jobs.");
      closeDeleteDialog();
      return;
    }

    setDeletingId(job.id);
    setError("");

    try {
      await deleteJob(job.id);
      closeDeleteDialog();
      await loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete job.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <AdminListPageLayout
        pageTitle="Jobs"
        createHref="/jobs/add"
        createLabel="Create Job"
        onRefresh={() => loadJobs(true)}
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
          <select
            value={locationFilter}
            onChange={(event) => setLocationFilter(event.target.value)}
            className={filterSelectClass}
          >
            <option value="all">All Locations</option>
            {locationOptions.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        }
        error={
          error ? (
            <Alert variant="error" title="Unable to load jobs" message={error} />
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
            { key: "title", label: "Title", sortable: true, align: "center" },
            { key: "company", label: "Company", sortable: true, align: "center" },
            { key: "location", label: "Location", sortable: true, align: "center" },
            { key: "status", label: "Status", sortable: true, align: "center" },
            { key: "actions", label: "Actions", align: "center" },
          ]}
          colSpan={6}
          isLoading={isLoading}
          isEmpty={!isLoading && sortedJobs.length === 0}
          loadingMessage="Loading jobs..."
          emptyMessage="No jobs found."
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
          {sortedJobs.map((job, index) => {
            const serialNumber = (page - 1) * pageSize + index + 1;
            const isActive = normalizeJobIsActive(job.is_active);

            return (
              <TableRow key={job.id}>
                <TableCell className={centeredCellClass}>
                  {serialNumber}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <span className="font-medium">{job.title}</span>
                </TableCell>
                <TableCell className={centeredCellClass}>{job.company}</TableCell>
                <TableCell className={centeredCellClass}>
                  {job.location ?? "-"}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <ClickableStatusBadge
                    isActive={isActive}
                    onClick={() =>
                      toggleStatusFilter(isActive, setStatusFilter)
                    }
                  />
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <div className="flex justify-center">
                    <TableRowActions
                      viewHref={`/jobs/${job.id}`}
                      editHref={`/jobs/${job.id}/edit`}
                      onDelete={() => openDeleteDialog(job)}
                      deleteDisabled={deletingId === job.id}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </AdminListTable>
      </AdminListPageLayout>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Are You Sure You Want to Delete?"
        message={
          jobToDelete
            ? `This will permanently delete "${jobToDelete.title}".`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={closeDeleteDialog}
        onConfirm={handleDeleteJob}
        isConfirmLoading={deletingId !== null}
      />
    </>
  );
}
