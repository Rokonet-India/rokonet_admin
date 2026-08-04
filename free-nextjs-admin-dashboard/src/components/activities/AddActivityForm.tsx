"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Input from "@/components/form/input/InputField";
import Select from "@/components/form/Select";
import Alert from "@/components/ui/alert/Alert";
import { getAuthSession } from "@/services/authSession";
import { createActivity } from "@/services/activitiesApi";
import { useRouter } from "next/navigation";
import Image from "next/image";
import React, { FormEvent, useState } from "react";

const FORM_ID = "create-promo-activity-form";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AddActivityForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [city, setCity] = useState("");
  const [isActive, setIsActive] = useState("1");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      setImageUrl("");
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setImageUrl(base64);
    } catch {
      setError("Failed to read image file.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please fill in activity title.");
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId || 25;

    setIsSubmitting(true);

    try {
      await createActivity(
        {
          admin_id: adminId,
          title: title.trim(),
          image_url: imageUrl,
          city: city.trim(),
          is_active: Number(isActive),
        },
        session?.accessToken
      );

      router.push("/activities");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create promo activity."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminEditFormLayout
      listLabel="Activities"
      listHref="/activities"
      entityName=""
      entityHref="/activities"
      pageTitle="Create Activity"
      cancelHref="/activities"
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
            <Alert variant="error" title="Unable to create activity" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection title="Promo Activity Information">
        <AdminEditFormSubSection
          title="Basic Information"
          onClear={() => {
            setTitle("");
            setCity("");
            setIsActive("1");
            setImageUrl("");
          }}
        >
          <AdminEditFormField label="Title" required>
            <Input
              type="text"
              placeholder="August Product Promotion"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </AdminEditFormField>

          <AdminEditFormField label="City">
            <Input
              type="text"
              placeholder="Mumbai"
              value={city}
              onChange={(event) => setCity(event.target.value)}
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

          <AdminEditFormField label="Activity Image (Base64)" className="lg:col-span-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-600 hover:file:bg-brand-100 dark:text-gray-400 dark:file:bg-brand-500/10 dark:file:text-brand-400"
            />
            {imageUrl && (
              <div className="mt-3 flex items-center gap-3">
                <div className="relative h-20 w-20 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
                  <Image
                    src={imageUrl}
                    alt="Preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Base64 Image Loaded
                </span>
              </div>
            )}
          </AdminEditFormField>
        </AdminEditFormSubSection>
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
