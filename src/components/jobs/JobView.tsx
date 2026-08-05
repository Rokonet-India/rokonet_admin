"use client";

import AdminDetailViewLayout, {
  AdminDetailField,
  AdminDetailSection,
} from "@/components/common/AdminDetailViewLayout";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import { getAuthSession } from "@/services/authSession";
import {
  JobContact,
  JobViewResponse,
  deleteJob,
  fetchJobView,
  normalizeJobIsActive,
} from "@/services/jobsApi";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

interface JobViewProps {
  jobId: number;
}

function formatSalary(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return "-";
  }

  return value.toLocaleString("en-IN");
}

function formatContact(contact: JobContact | null | undefined) {
  if (!contact?.name?.trim() && !contact?.number?.trim()) {
    return "-";
  }

  if (contact.name?.trim() && contact.number?.trim()) {
    return `${contact.name} (${contact.number})`;
  }

  return contact.name?.trim() || contact.number?.trim() || "-";
}

export default function JobView({ jobId }: JobViewProps) {
  const router = useRouter();
  const [job, setJob] = useState<JobViewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTogglingActive, setIsTogglingActive] = useState(false);

  const loadJob = useCallback(async () => {
    const session = getAuthSession();

    if (!session?.userId) {
      setError("Please sign in to view job details.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchJobView(jobId);
      setJob(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load job details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  useEffect(() => {
    if (!isLoading && error && error.includes("sign in")) {
      router.replace("/signin");
    }
  }, [isLoading, error, router]);

  useEffect(() => {
    if (!isLoading && !job && !error) {
      router.replace("/jobs");
    }
  }, [isLoading, job, error, router]);

  const handleToggleActive = () => {
    if (!job) {
      return;
    }

    setIsTogglingActive(true);
    setJob((current) =>
      current
        ? {
            ...current,
            is_active: normalizeJobIsActive(current.is_active) === 1 ? 0 : 1,
          }
        : current
    );
    setIsTogglingActive(false);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) {
      return;
    }

    setShowDeleteDialog(false);
  };

  const handleDeleteJob = async () => {
    const session = getAuthSession();

    if (!session?.userId) {
      setError("Please sign in to delete jobs.");
      closeDeleteDialog();
      return;
    }

    setIsDeleting(true);
    setError("");

    try {
      await deleteJob(jobId);
      closeDeleteDialog();
      router.push("/jobs");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete job.");
    } finally {
      setIsDeleting(false);
    }
  };

  const isActive = job ? normalizeJobIsActive(job.is_active) : 0;

  return (
    <>
      <AdminDetailViewLayout
        listLabel="Jobs"
        listHref="/jobs"
        entityName={job?.title ?? "Job"}
        editHref={`/jobs/${jobId}/edit`}
        isActive={isActive}
        isTogglingActive={isTogglingActive}
        onToggleActive={handleToggleActive}
        onDelete={() => {
          setError("");
          setShowDeleteDialog(true);
        }}
        isDeleting={isDeleting}
        createdBy={job?.created_by}
        createdOn={job?.created_on}
        updatedBy={job?.updated_by}
        updatedOn={job?.updated_on}
        isLoading={isLoading}
        error={
          error ? (
            <div className="px-4 pt-4 md:px-6">
              <Alert variant="error" title="Error" message={error} />
            </div>
          ) : undefined
        }
      >
        {job ? (
          <>
            <div className="border-b border-gray-200 px-4 py-5 dark:border-gray-800 md:px-6">
              <p className="text-lg font-semibold text-gray-800 dark:text-white/90">
                {job.title}
              </p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {job.company}
              </p>
            </div>

            <AdminDetailSection
              title="Job Overview"
              iconClass="fa-solid fa-briefcase"
            >
              <AdminDetailField label="Company" value={job.company} />
              <AdminDetailField label="Location" value={job.location} />
              <AdminDetailField
                label="Salary"
                value={formatSalary(job.salary)}
              />
              <AdminDetailField label="Experience" value={job.experience} />
              <AdminDetailField label="Headquater" value={job.headquater} />
              <AdminDetailField label="Qualification" value={job.qualification} />
              <AdminDetailField label="Speciallity" value={job.speciallity} />
              <AdminDetailField label="Division" value={job.division} />
              <AdminDetailField label="Status">
                <Badge size="sm" color={isActive === 1 ? "success" : "error"}>
                  {isActive === 1 ? "Active" : "Inactive"}
                </Badge>
              </AdminDetailField>
            </AdminDetailSection>

            <AdminDetailSection
              title="Contact Information"
              iconClass="fa-solid fa-phone"
            >
              {(() => {
                const availableContacts = [
                  job.contact_1,
                  job.contact_2,
                  job.contact_3,
                  job.contact_4,
                ].filter((c): c is JobContact =>
                  Boolean(c?.name?.trim() || c?.number?.trim())
                );

                if (availableContacts.length === 0) {
                  return <AdminDetailField label="Contact 1" value="-" />;
                }

                return availableContacts.map((contact, index) => (
                  <AdminDetailField
                    key={index}
                    label={`Contact ${index + 1}`}
                    value={formatContact(contact)}
                  />
                ));
              })()}
            </AdminDetailSection>

            <AdminDetailSection
              title="Job Description"
              iconClass="fa-solid fa-align-left"
            >
              <div className="lg:col-span-4">
                <AdminDetailField label="Description">
                  <p className="whitespace-pre-wrap">{job.description}</p>
                </AdminDetailField>
              </div>
            </AdminDetailSection>
          </>
        ) : null}
      </AdminDetailViewLayout>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Are You Sure You Want to Delete?"
        message={
          job ? `This will permanently delete "${job.title}".` : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={closeDeleteDialog}
        onConfirm={handleDeleteJob}
        isConfirmLoading={isDeleting}
      />
    </>
  );
}
