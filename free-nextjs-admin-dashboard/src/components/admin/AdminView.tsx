"use client";

import AdminDetailViewLayout, {
  AdminDetailField,
  AdminDetailSection,
} from "@/components/common/AdminDetailViewLayout";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import UserAvatar from "@/components/common/UserAvatar";
import { formatDisplayName } from "@/components/common/adminListUtils";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import { getAuthSession } from "@/services/authSession";
import {
  AdminViewResponse,
  deleteAdmin,
  fetchAdminView,
  normalizeAdminIsActive,
} from "@/services/adminsApi";
import { updateActiveStatus } from "@/services/commonApi";
import { getAdminById } from "@/data/adminUiData";
import { formatDisplayDate } from "@/utils/dateUtils";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

interface AdminViewProps {
  adminId: number;
}

export default function AdminView({ adminId }: AdminViewProps) {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminViewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTogglingActive, setIsTogglingActive] = useState(false);

  const loadAdmin = useCallback(async () => {
    const session = getAuthSession();
    const loggedInAdminId = session?.userId;

    if (!loggedInAdminId) {
      setError("Please sign in to view admin details.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchAdminView(loggedInAdminId, adminId);
      setAdmin(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load admin details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [adminId]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  useEffect(() => {
    if (!isLoading && error && error.includes("sign in")) {
      router.replace("/signin");
    }
  }, [isLoading, error, router]);

  useEffect(() => {
    if (!isLoading && !admin && !error) {
      router.replace("/admins");
    }
  }, [isLoading, admin, error, router]);

  const handleToggleActive = async () => {
    if (!admin) {
      return;
    }

    const session = getAuthSession();

    if (!session?.userId) {
      setError("Please sign in to update admin status.");
      return;
    }

    setIsTogglingActive(true);
    setError("");

    const currentIsActive = normalizeAdminIsActive(admin.is_active);
    const nextIsActive = currentIsActive === 1 ? 0 : 1;

    try {
      await updateActiveStatus(
        { user_id: admin.id, is_active: nextIsActive },
        session.accessToken
      );
      setAdmin((current) =>
        current ? { ...current, is_active: nextIsActive === 1 } : current
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update admin status."
      );
    } finally {
      setIsTogglingActive(false);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!admin) {
      return;
    }

    const session = getAuthSession();
    const loggedInAdminId = session?.userId;

    if (!loggedInAdminId) {
      setError("Please sign in to delete admins.");
      setShowDeleteDialog(false);
      return;
    }

    setIsDeleting(true);
    setError("");

    try {
      await deleteAdmin(
        { admin_id: loggedInAdminId, user_id: admin.id },
        session.accessToken
      );
      setShowDeleteDialog(false);
      router.push("/admins");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete admin.");
      setShowDeleteDialog(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const isActive = admin ? normalizeAdminIsActive(admin.is_active) : 0;
  const auditInfo = admin ? getAdminById(admin.id) : null;

  return (
    <>
      <AdminDetailViewLayout
        listLabel="Admins"
        listHref="/admins"
        entityName={admin?.name ? formatDisplayName(admin.name) : "Admin"}
        editHref={`/admins/${adminId}/edit`}
        isActive={isActive}
        isTogglingActive={isTogglingActive}
        onToggleActive={handleToggleActive}
        onDelete={() => setShowDeleteDialog(true)}
        isDeleting={isDeleting}
        createdBy={auditInfo?.created_by ?? "Viraj Kadam Sir"}
        createdOn={admin?.created_at ?? auditInfo?.created_on}
        updatedBy={auditInfo?.updated_by ?? "Viraj Kadam Sir"}
        updatedOn={admin?.updated_at ?? auditInfo?.updated_on}
        isLoading={isLoading}
        error={
          error ? (
            <div className="px-4 pt-4 md:px-6">
              <Alert variant="error" title="Error" message={error} />
            </div>
          ) : undefined
        }
      >
        {admin ? (
          <>
            <div className="border-b border-gray-200 px-4 py-5 dark:border-gray-800 md:px-6">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                <UserAvatar
                  name={admin.name}
                  profilePicture={admin.image}
                  size={72}
                />
                <div className="text-center sm:text-left">
                  <p className="text-lg font-semibold text-gray-800 dark:text-white/90">
                    {formatDisplayName(admin.name)}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {admin.role}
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
                value={formatDisplayName(admin.name)}
              />
              <AdminDetailField label="Role" value={admin.role} />
              <AdminDetailField
                label="Super Admin"
                value={admin.is_super_admin ? "Yes" : "No"}
              />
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
              <AdminDetailField label="Mobile No." value={admin.mobile} />
              <AdminDetailField label="Official Email" value={admin.email} />
            </AdminDetailSection>

            <AdminDetailSection
              title="Account Information"
              iconClass="fa-solid fa-clock"
            >
              <AdminDetailField
                label="Created At"
                value={formatDisplayDate(admin.created_at)}
              />
              <AdminDetailField
                label="Updated At"
                value={formatDisplayDate(admin.updated_at)}
              />
            </AdminDetailSection>
          </>
        ) : null}
      </AdminDetailViewLayout>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Are You Sure You Want to Delete?"
        message={
          admin ? `This will permanently delete "${admin.name}".` : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteAdmin}
        isConfirmLoading={isDeleting}
      />
    </>
  );
}
