"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { getAuthSession } from "@/services/authSession";
import { createDoctor } from "@/services/doctorsApi";
import { isValidPhone, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";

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
  const [successMessage, setSuccessMessage] = useState("");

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
    setSuccessMessage("");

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
      const response = await createDoctor(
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

      setSuccessMessage(response.message || "Doctor created successfully.");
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
    <div className="space-y-6">
      <PageBreadcrumb
        pageTitle="Add Doctor"
        showTitle={false}
        items={[{ label: "Doctor", href: "/doctor" }]}
      />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            Add Doctor
          </h2>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6"
        >
          {error && (
            <Alert variant="error" title="Unable to create doctor" message={error} />
          )}
          {successMessage && (
            <Alert
              variant="success"
              title="Doctor created"
              message={successMessage}
            />
          )}

          <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            <div>
              <Label>Name</Label>
              <Input
                type="text"
                placeholder="Dr. John Doe"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div>
              <Label>Mobile</Label>
              <Input
                type="tel"
                placeholder="9876543210"
                value={mobile}
                onChange={(event) => setMobile(event.target.value)}
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="doctor@hospital.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div>
              <Label>Status</Label>
              <Select
                options={[
                  { value: "1", label: "Active" },
                  { value: "0", label: "Inactive" },
                ]}
                placeholder="Select status"
                defaultValue={isActive}
                onChange={setIsActive}
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Profile Picture</Label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-600 hover:file:bg-brand-100 dark:text-gray-400 dark:file:bg-brand-500/10 dark:file:text-brand-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Link href="/doctor">
              <Button size="sm" variant="outline" type="button">
                Cancel
              </Button>
            </Link>
            <Button size="sm" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
