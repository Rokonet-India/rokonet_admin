"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import Alert from "@/components/ui/alert/Alert";
import { isValidPhone, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import { getAuthSession } from "@/services/authSession";
import { createAdmin } from "@/services/adminsApi";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";

const FORM_ID = "create-admin-form";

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

export default function AddAdminForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [isActive, setIsActive] = useState("1");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      setProfileImage(null);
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

    if (!name.trim() || !mobile.trim()) {
      setError("Please fill in name and mobile.");
      return;
    }

    if (!isValidPhone(mobile.trim())) {
      setError(PHONE_ERROR_MESSAGE);
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to create an admin.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await createAdmin({
        admin_id: adminId,
        name: name.trim(),
        email: email.trim() || null,
        mobile: mobile.trim(),
        is_active: isActive === "1",
        profile_image: profileImage,
      });

      router.push(response.id ? `/admins/${response.id}` : "/admins");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create admin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminEditFormLayout
      listLabel="Admins"
      listHref="/admins"
      entityName=""
      entityHref="/admins"
      pageTitle="Create Admin"
      cancelHref="/admins"
      formId={FORM_ID}
      hideEntityBreadcrumb
      isSubmitting={isSubmitting}
      showFooterActions
      submitLabel="Save"
      submittingLabel="Saving..."
      onSubmit={handleSubmit}
      error={
        error ? (
          <div className="px-4 pt-4 md:px-6">
            <Alert variant="error" title="Unable to create admin" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection title="Personal Details">
        <AdminEditFormSubSection
          title="Basic Information"
          onClear={() => {
            setName("");
            setMobile("");
            setEmail("");
            setIsActive("1");
            setProfileImage(null);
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
          <AdminEditFormField label="Mobile No." required>
            <Input
              type="tel"
              placeholder="9876543210"
              value={mobile}
              onChange={(event) => setMobile(event.target.value)}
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
