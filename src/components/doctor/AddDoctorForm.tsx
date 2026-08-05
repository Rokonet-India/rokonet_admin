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
import { createDoctor } from "@/services/doctorsApi";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";

const FORM_ID = "create-doctor-form";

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

export default function AddDoctorForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [isActive, setIsActive] = useState("1");
  const [profilePicture, setProfilePicture] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      setProfilePicture(undefined);
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setProfilePicture(base64);
    } catch {
      setError("Failed to read profile picture.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!name.trim() || !mobile.trim() || !email.trim()) {
      setError("Please fill in name, mobile, and email.");
      return;
    }

    if (!isValidPhone(mobile.trim())) {
      setError(PHONE_ERROR_MESSAGE);
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to create a doctor.");
      return;
    }

    setIsSubmitting(true);

    try {
      await createDoctor(
        {
          admin_id: adminId,
          name: name.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          role: "doctor",
          is_active: Number(isActive),
          ...(profilePicture ? { profile_picture: profilePicture } : {}),
        },
        session.accessToken
      );

      router.push("/doctor");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create doctor."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminEditFormLayout
      listLabel="Doctor"
      listHref="/doctor"
      entityName=""
      entityHref="/doctor"
      pageTitle="Create Doctor"
      cancelHref="/doctor"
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
            <Alert variant="error" title="Unable to create doctor" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection title="Personal Details" hideTitle>
        <AdminEditFormSubSection
          title="Basic Information"
          hideTitle
          onClear={() => {
            setName("");
            setMobile("");
            setEmail("");
            setIsActive("1");
            setProfilePicture(undefined);
          }}
        >
          <AdminEditFormField label="Name" required>
            <Input
              type="text"
              placeholder="Dr. John Doe"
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
          <AdminEditFormField label="Official Email" required>
            <Input
              type="email"
              placeholder="doctor@hospital.com"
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
          <AdminEditFormField label="Profile Picture" className="lg:col-span-4">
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
