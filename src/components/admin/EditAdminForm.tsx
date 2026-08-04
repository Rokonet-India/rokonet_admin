"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import { formatDisplayName } from "@/components/common/adminListUtils";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import Alert from "@/components/ui/alert/Alert";
import { getAuthSession } from "@/services/authSession";
import {
  AdminViewResponse,
  fetchAdminView,
  updateAdmin,
} from "@/services/adminsApi";
import { useRouter } from "next/navigation";
import React, { FormEvent, useCallback, useEffect, useState } from "react";

interface EditAdminFormProps {
  adminId: number;
}

const FORM_ID = "update-admin-form";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function EditAdminForm({ adminId }: EditAdminFormProps) {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminViewResponse | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isActive, setIsActive] = useState("1");
  const [profileImage, setProfileImage] = useState<string | null | undefined>(
    undefined
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const applyAdminData = (data: AdminViewResponse) => {
    setAdmin(data);
    setName(data.name);
    setEmail(data.email || "");
    setIsActive(data.is_active ? "1" : "0");
    setProfileImage(undefined);
  };

  const loadAdmin = useCallback(async () => {
    const session = getAuthSession();
    const loggedInAdminId = session?.userId;

    if (!loggedInAdminId) {
      setError("Please sign in to edit admin details.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchAdminView(loggedInAdminId, adminId);
      applyAdminData(data);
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

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      setProfileImage(undefined);
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setProfileImage(base64);
    } catch {
      setError("Failed to read profile image.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please fill in name.");
      return;
    }

    const session = getAuthSession();
    const loggedInAdminId = session?.userId;

    if (!loggedInAdminId || !admin) {
      setError("Please sign in to update admin.");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateAdmin({
        admin_id: loggedInAdminId,
        user_id: admin.id,
        name: name.trim(),
        email: email.trim() || null,
        is_active: isActive === "1",
        ...(profileImage !== undefined
          ? { profile_image: profileImage }
          : {}),
      });

      router.push(`/admins/${admin.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update admin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminEditFormLayout
      listLabel="Admins"
      listHref="/admins"
      entityName={admin ? formatDisplayName(admin.name) : "Admin"}
      entityHref={`/admins/${adminId}`}
      pageTitle="Update Admin"
      cancelHref={`/admins/${adminId}`}
      formId={FORM_ID}
      isLoading={isLoading}
      isSubmitting={isSubmitting}
      loadingMessage="Loading admin details..."
      onRefresh={loadAdmin}
      onSubmit={handleSubmit}
      showFooterActions
      error={
        error ? (
          <div className="px-4 pt-4 md:px-6">
            <Alert variant="error" title="Unable to update admin" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection title="Personal Details">
        <AdminEditFormSubSection
          title="Basic Information"
          onClear={() => {
            if (admin) {
              applyAdminData(admin);
            }
          }}
        >
          <AdminEditFormField label="Name" required>
            <Input
              type="text"
              placeholder="Admin name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Official Email">
            <Input
              type="email"
              placeholder="admin@rokonet.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Mobile No.">
            <Input
              type="tel"
              placeholder="Mobile number"
              value={admin?.mobile ?? ""}
              disabled
            />
          </AdminEditFormField>
          <AdminEditFormField label="Role">
            <Input type="text" value={admin?.role ?? ""} disabled />
          </AdminEditFormField>
          <AdminEditFormField label="Status">
            <Select
              options={[
                { value: "1", label: "Active" },
                { value: "0", label: "Inactive" },
              ]}
              placeholder="Select status"
              defaultValue={isActive}
              onChange={setIsActive}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Profile Image" className="lg:col-span-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-600 hover:file:bg-brand-100 dark:text-gray-400 dark:file:bg-brand-500/10 dark:file:text-brand-400"
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
