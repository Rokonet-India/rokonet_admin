"use client";

import ActiveSessionsSection from "@/components/common/ActiveSessionsSection";
import ActivityStatsSection from "@/components/common/ActivityStatsSection";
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
} from "@/services/mrsApi";
import { updateActiveStatus } from "@/services/commonApi";
import { formatDisplayName } from "@/components/common/adminListUtils";
import { formatDisplayDate } from "@/utils/dateUtils";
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

    if (!session?.userId) {
      setError("Please sign in to update MR status.");
      return;
    }

    setIsTogglingActive(true);
    setError("");

    const nextIsActive = mr.is_active === 1 ? 0 : 1;

    try {
      await updateActiveStatus(
        { user_id: mr.id, is_active: nextIsActive },
        session.accessToken
      );
      setMR((current) =>
        current ? { ...current, is_active: nextIsActive } : current
      );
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
            <ActiveSessionsSection
              userId={mr.id}
              sessions={mr.active_sessions}
              onSessionsChange={(sessions) =>
                setMR((current) =>
                  current ? { ...current, active_sessions: sessions } : current
                )
              }
            />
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
              <AdminDetailField
                label="Company"
                value={mr.company_name || mr.company}
              />
              <AdminDetailField
                label="Date of Birth"
                value={formatDisplayDate(mr.dob)}
              />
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
              <AdminDetailField label="Tour Plans" value={mr.tour_plan_count} />
              <AdminDetailField
                label="Last Login"
                value={formatDisplayDate(mr.last_login)}
              />
            </AdminDetailSection>

            <ActivityStatsSection
              stats={{
                newsViewCount: mr.news_view_count,
                newsShareCount: mr.news_share_count,
                jobsViewCount: mr.jobs_view_count,
                jobsShareCount: mr.jobs_share_count,
                samplesViewCount: mr.samples_view_count,
                samplesShareCount: mr.samples_share_count,
                requirementViewCount: mr.requirement_view_count,
                requirementShareCount: mr.requirement_share_count,
              }}
            />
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
