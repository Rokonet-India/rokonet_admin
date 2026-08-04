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
  ActivityViewResponse,
  deleteActivity,
  fetchActivityView,
} from "@/services/activitiesApi";
import { updateActiveStatus } from "@/services/commonApi";
import { formatDisplayName } from "@/components/common/adminListUtils";
import { formatDisplayDate } from "@/utils/dateUtils";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

interface ActivityViewProps {
  activityId: number;
}

export default function ActivityView({ activityId }: ActivityViewProps) {
  const router = useRouter();
  const [activity, setActivity] = useState<ActivityViewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTogglingActive, setIsTogglingActive] = useState(false);

  const loadActivity = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId || 25;

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchActivityView(adminId, activityId, session?.accessToken);
      setActivity(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load activity details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [activityId]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  useEffect(() => {
    if (!isLoading && error && !activity) {
      router.replace("/activities");
    }
  }, [isLoading, error, activity, router]);

  const handleToggleActive = async () => {
    if (!activity) {
      return;
    }

    const session = getAuthSession();
    setIsTogglingActive(true);
    setError("");

    const nextIsActive = activity.is_active === 1 ? 0 : 1;

    try {
      await updateActiveStatus(
        { user_id: activity.id, is_active: nextIsActive },
        session?.accessToken
      );
      setActivity((current) =>
        current ? { ...current, is_active: nextIsActive } : current
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update activity status."
      );
    } finally {
      setIsTogglingActive(false);
    }
  };

  const handleDeleteActivity = async () => {
    if (!activity) {
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId || 25;

    setIsDeleting(true);
    setError("");

    try {
      await deleteActivity(
        { admin_id: adminId, promo_activity_id: activity.id, activity_id: activity.id, user_id: activity.id },
        session?.accessToken
      );
      setShowDeleteDialog(false);
      router.push("/activities");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete activity."
      );
      setShowDeleteDialog(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AdminDetailViewLayout
        listLabel="Activities"
        listHref="/activities"
        entityName={
          activity?.title || activity?.name
            ? formatDisplayName(activity.title || activity.name)
            : "Activity"
        }
        editHref={`/activities/${activityId}/edit`}
        isActive={activity?.is_active ?? 0}
        isTogglingActive={isTogglingActive}
        onToggleActive={handleToggleActive}
        onDelete={() => setShowDeleteDialog(true)}
        isDeleting={isDeleting}
        createdBy={activity?.created_by}
        createdOn={activity?.create_on || activity?.created_on}
        updatedBy={activity?.updated_by}
        updatedOn={activity?.updated_on}
        isLoading={isLoading}
        error={
          error ? (
            <div className="px-4 pt-4 md:px-6">
              <Alert variant="error" title="Error" message={error} />
            </div>
          ) : undefined
        }
        footerExtra={
          activity?.active_sessions?.length ? (
            <ActiveSessionsSection
              userId={activity.id}
              sessions={activity.active_sessions}
              onSessionsChange={(sessions) =>
                setActivity((current) =>
                  current ? { ...current, active_sessions: sessions } : current
                )
              }
            />
          ) : undefined
        }
      >
        {activity ? (
          <>
            <div className="border-b border-gray-200 px-4 py-5 dark:border-gray-800 md:px-6">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                <UserAvatar
                  name={activity.title || activity.name}
                  profilePicture={activity.image_url || activity.profile_picture}
                  size={72}
                />
                <div className="text-center sm:text-left">
                  <p className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    {formatDisplayName(activity.title || activity.name)}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {activity.city || "Promo Activity"}
                  </p>
                </div>
              </div>
            </div>

            <AdminDetailSection
              title="Activity Details"
              iconClass="fa-regular fa-calendar-check"
            >
              <AdminDetailField
                label="Title"
                value={formatDisplayName(activity.title || activity.name)}
              />
              <AdminDetailField label="City / Location" value={activity.city} />
              <AdminDetailField
                label="Created By"
                value={activity.created_by}
              />
              <AdminDetailField
                label="Created By ID"
                value={activity.created_by_id}
              />
              <AdminDetailField
                label="Created On"
                value={activity.create_on || formatDisplayDate(activity.created_on)}
              />
              <AdminDetailField
                label="Updated By"
                value={activity.updated_by}
              />
              <AdminDetailField
                label="Updated On"
                value={activity.updated_on ? formatDisplayDate(activity.updated_on) : null}
              />
              <AdminDetailField
                label="Interested Count"
                value={activity.interested_count ?? 0}
              />
              <AdminDetailField label="Status">
                <Badge
                  size="sm"
                  color={activity.is_active === 1 ? "success" : "error"}
                >
                  {activity.is_active === 1 ? "Active" : "Inactive"}
                </Badge>
              </AdminDetailField>
            </AdminDetailSection>
          </>
        ) : null}
      </AdminDetailViewLayout>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Are You Sure You Want to Delete?"
        message={
          activity
            ? `This will permanently delete "${activity.title || activity.name}".`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteActivity}
        isConfirmLoading={isDeleting}
      />
    </>
  );
}
