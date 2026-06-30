"use client";

import ActiveSessionsSection from "@/components/common/ActiveSessionsSection";
import AdminDetailViewLayout, {
  AdminDetailField,
  AdminDetailSection,
} from "@/components/common/AdminDetailViewLayout";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import UserAvatar from "@/components/common/UserAvatar";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import { getAuthSession } from "@/services/authSession";
import {
  MRViewResponse,
  deleteMR,
  fetchMRView,
  updateMR,
} from "@/services/mrsApi";
import { formatDisplayName } from "@/components/common/adminListUtils";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

interface MRViewProps {
  mrId: number;
}

export default function MRView({ mrId }: MRViewProps) {
  const router = useRouter();
  const [mr, setMR] = useState<MRViewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTogglingActive, setIsTogglingActive] = useState(false);

  const loadMR = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view MR details.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchMRView(adminId, mrId, session.accessToken);
      setMR(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load MR details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [mrId]);

  useEffect(() => {
    loadMR();
  }, [loadMR]);

  useEffect(() => {
    if (!isLoading && error && !mr) {
      router.replace("/mr");
    }
  }, [isLoading, error, mr, router]);

  const handleToggleActive = async () => {
    if (!mr) {
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to update MR status.");
      return;
    }

    setIsTogglingActive(true);
    setError("");

    try {
      await updateMR(
        {
          admin_id: adminId,
          user_id: mr.id,
          name: mr.name,
          mobile: mr.mobile,
          email: mr.email || "",
          role: "mr",
          headquarters: mr.headquarters,
          dob: mr.dob,
          blood_group: mr.blood_group,
          qualification: mr.qualification,
          designation: mr.designation,
          city: mr.city,
          is_active: mr.is_active === 1 ? 0 : 1,
        },
        session.accessToken
      );
      await loadMR();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update MR status."
      );
    } finally {
      setIsTogglingActive(false);
    }
  };

  const handleDeleteMR = async () => {
    if (!mr) {
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to delete MRs.");
      setShowDeleteDialog(false);
      return;
    }

    setIsDeleting(true);
    setError("");

    try {
      await deleteMR({ admin_id: adminId, user_id: mr.id }, session.accessToken);
      setShowDeleteDialog(false);
      router.push("/mr");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete MR.");
      setShowDeleteDialog(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AdminDetailViewLayout
        listLabel="MR"
        listHref="/mr"
        entityName={mr?.name ? formatDisplayName(mr.name) : "MR"}
        editHref={`/mr/${mrId}/edit`}
        isActive={mr?.is_active ?? 0}
        isTogglingActive={isTogglingActive}
        onToggleActive={handleToggleActive}
        onDelete={() => setShowDeleteDialog(true)}
        isDeleting={isDeleting}
        createdBy={mr?.created_by}
        createdOn={mr?.created_on}
        updatedBy={mr?.updated_by}
        updatedOn={mr?.updated_on}
        isLoading={isLoading}
        error={
          error ? (
            <div className="px-4 pt-4 md:px-6">
              <Alert variant="error" title="Error" message={error} />
            </div>
          ) : undefined
        }
        footerExtra={
          mr?.active_sessions?.length ? (
            <ActiveSessionsSection sessions={mr.active_sessions} />
          ) : undefined
        }
      >
        {mr ? (
          <>
            <div className="border-b border-gray-200 px-4 py-5 dark:border-gray-800 md:px-6">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                <UserAvatar
                  name={mr.name}
                  profilePicture={mr.profile_picture}
                  size={72}
                />
                <div className="text-center sm:text-left">
                  <p className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    {formatDisplayName(mr.name)}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {mr.designation || "-"}
                  </p>
                </div>
              </div>
            </div>

            <AdminDetailSection
              title="Personal Details"
              iconClass="fa-regular fa-user"
            >
              <AdminDetailField
                label="Full Name"
                value={formatDisplayName(mr.name)}
              />
              <AdminDetailField label="Date of Birth" value={mr.dob} />
              <AdminDetailField label="Blood Group" value={mr.blood_group} />
              <AdminDetailField label="City" value={mr.city} />
              <AdminDetailField label="Headquarters" value={mr.headquarters} />
              <AdminDetailField label="Designation" value={mr.designation} />
              <AdminDetailField label="Qualification" value={mr.qualification} />
              <AdminDetailField label="Status">
                <Badge size="sm" color={mr.is_active === 1 ? "success" : "error"}>
                  {mr.is_active === 1 ? "Active" : "Inactive"}
                </Badge>
              </AdminDetailField>
            </AdminDetailSection>

            <AdminDetailSection
              title="Contact Information"
              iconClass="fa-solid fa-phone"
            >
              <AdminDetailField label="Mobile No." value={mr.mobile} />
              <AdminDetailField label="Official Email" value={mr.email} />
            </AdminDetailSection>

            <AdminDetailSection
              title="Professional Details"
              iconClass="fa-solid fa-briefcase"
            >
              <AdminDetailField
                label="Connected Doctors"
                value={mr.connected_doctors_count}
              />
              <AdminDetailField
                label="Connected MRs"
                value={mr.connected_mr_count}
              />
              <AdminDetailField label="Jobs" value={mr.job_count} />
              <AdminDetailField label="Tour Plans" value={mr.tour_plan_count} />
              <AdminDetailField label="Samples" value={mr.sample_count} />
              <AdminDetailField label="Last Login" value={mr.last_login} />
            </AdminDetailSection>
          </>
        ) : null}
      </AdminDetailViewLayout>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Are You Sure You Want to Delete?"
        message={
          mr ? `This will permanently delete "${mr.name}".` : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteMR}
        isConfirmLoading={isDeleting}
      />
    </>
  );
}
