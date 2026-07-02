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
  DoctorViewResponse,
  deleteDoctor,
  fetchDoctorView,
} from "@/services/doctorsApi";
import { updateActiveStatus } from "@/services/commonApi";
import { formatDisplayName } from "@/components/common/adminListUtils";
import { formatDisplayDate } from "@/utils/dateUtils";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

interface DoctorViewProps {
  doctorId: number;
}

export default function DoctorView({ doctorId }: DoctorViewProps) {
  const router = useRouter();
  const [doctor, setDoctor] = useState<DoctorViewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTogglingActive, setIsTogglingActive] = useState(false);

  const loadDoctor = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view doctor details.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchDoctorView(adminId, doctorId, session.accessToken);
      setDoctor(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load doctor details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    loadDoctor();
  }, [loadDoctor]);

  useEffect(() => {
    if (!isLoading && error && !doctor) {
      router.replace("/doctor");
    }
  }, [isLoading, error, doctor, router]);

  const handleToggleActive = async () => {
    if (!doctor) {
      return;
    }

    const session = getAuthSession();

    if (!session?.userId) {
      setError("Please sign in to update doctor status.");
      return;
    }

    setIsTogglingActive(true);
    setError("");

    const nextIsActive = doctor.is_active === 1 ? 0 : 1;

    try {
      await updateActiveStatus(
        { user_id: doctor.id, is_active: nextIsActive },
        session.accessToken
      );
      setDoctor((current) =>
        current ? { ...current, is_active: nextIsActive } : current
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update doctor status."
      );
    } finally {
      setIsTogglingActive(false);
    }
  };

  const handleDeleteDoctor = async () => {
    if (!doctor) {
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to delete doctors.");
      setShowDeleteDialog(false);
      return;
    }

    setIsDeleting(true);
    setError("");

    try {
      await deleteDoctor(
        { admin_id: adminId, user_id: doctor.id },
        session.accessToken
      );
      setShowDeleteDialog(false);
      router.push("/doctor");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete doctor.");
      setShowDeleteDialog(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AdminDetailViewLayout
        listLabel="Doctor"
        listHref="/doctor"
        entityName={
          doctor?.name ? formatDisplayName(doctor.name) : "Doctor"
        }
        editHref={`/doctor/${doctorId}/edit`}
        isActive={doctor?.is_active ?? 0}
        isTogglingActive={isTogglingActive}
        onToggleActive={handleToggleActive}
        onDelete={() => setShowDeleteDialog(true)}
        isDeleting={isDeleting}
        createdBy={doctor?.created_by}
        createdOn={doctor?.created_on}
        updatedBy={doctor?.updated_by}
        updatedOn={doctor?.updated_on}
        isLoading={isLoading}
        error={
          error ? (
            <div className="px-4 pt-4 md:px-6">
              <Alert variant="error" title="Error" message={error} />
            </div>
          ) : undefined
        }
        footerExtra={
          doctor?.active_sessions?.length ? (
            <ActiveSessionsSection
              userId={doctor.id}
              sessions={doctor.active_sessions}
              onSessionsChange={(sessions) =>
                setDoctor((current) =>
                  current ? { ...current, active_sessions: sessions } : current
                )
              }
            />
          ) : undefined
        }
      >
        {doctor ? (
          <>
            <div className="border-b border-gray-200 px-4 py-5 dark:border-gray-800 md:px-6">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                <UserAvatar
                  name={doctor.name}
                  profilePicture={doctor.profile_picture}
                  size={72}
                />
                <div className="text-center sm:text-left">
                  <p className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    {formatDisplayName(doctor.name)}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {doctor.designation || "-"}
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
                value={formatDisplayName(doctor.name)}
              />
              <AdminDetailField
                label="Date of Birth"
                value={formatDisplayDate(doctor.dob)}
              />
              <AdminDetailField label="Blood Group" value={doctor.blood_group} />
              <AdminDetailField label="City" value={doctor.city} />
              <AdminDetailField label="Headquarters" value={doctor.headquarters} />
              <AdminDetailField label="Designation" value={doctor.designation} />
              <AdminDetailField label="Qualification" value={doctor.qualification} />
              <AdminDetailField label="Status">
                <Badge
                  size="sm"
                  color={doctor.is_active === 1 ? "success" : "error"}
                >
                  {doctor.is_active === 1 ? "Active" : "Inactive"}
                </Badge>
              </AdminDetailField>
            </AdminDetailSection>

            <AdminDetailSection
              title="Contact Information"
              iconClass="fa-solid fa-phone"
            >
              <AdminDetailField label="Mobile No." value={doctor.mobile} />
              <AdminDetailField label="Official Email" value={doctor.email} />
              <AdminDetailField
                label="Clinic Name"
                value={doctor.clinic_name}
              />
              <AdminDetailField
                label="Clinic Address"
                value={doctor.clinic_address}
              />
            </AdminDetailSection>

            <AdminDetailSection
              title="Professional Details"
              iconClass="fa-solid fa-briefcase"
            >
              <AdminDetailField
                label="Registration No."
                value={doctor.registration_no}
              />
              <AdminDetailField
                label="Connected Doctors"
                value={doctor.connected_doctors_count}
              />
              <AdminDetailField
                label="Connected MRs"
                value={doctor.connected_mr_count}
              />
              <AdminDetailField
                label="Last Login"
                value={formatDisplayDate(doctor.last_login)}
              />
            </AdminDetailSection>

            <ActivityStatsSection
              stats={{
                newsViewCount: doctor.news_view_count,
                newsShareCount: doctor.news_share_count,
                jobsViewCount: doctor.jobs_view_count,
                jobsShareCount: doctor.jobs_share_count,
                samplesViewCount: doctor.samples_view_count,
                samplesShareCount: doctor.samples_share_count,
                requirementViewCount: doctor.requirement_view_count,
                requirementShareCount: doctor.requirement_share_count,
              }}
            />
          </>
        ) : null}
      </AdminDetailViewLayout>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Are You Sure You Want to Delete?"
        message={
          doctor
            ? `This will permanently delete "${doctor.name}".`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteDoctor}
        isConfirmLoading={isDeleting}
      />
    </>
  );
}
