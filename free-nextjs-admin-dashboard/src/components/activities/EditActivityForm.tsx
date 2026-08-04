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
  ActivityViewResponse,
  fetchActivityView,
  updateActivity,
} from "@/services/activitiesApi";
import { useRouter } from "next/navigation";
import Image from "next/image";
import React, { FormEvent, useCallback, useEffect, useState } from "react";

interface EditActivityFormProps {
  activityId: number;
}

const FORM_ID = "update-promo-activity-form";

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

export default function EditActivityForm({ activityId }: EditActivityFormProps) {
  const router = useRouter();
  const [activity, setActivity] = useState<ActivityViewResponse | null>(null);
  const [title, setTitle] = useState("");
  const [city, setCity] = useState("");
  const [isActive, setIsActive] = useState("1");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const applyActivityData = (data: ActivityViewResponse) => {
    setActivity(data);
    setTitle(data.title || data.name || "");
    setCity(data.city || "");
    setIsActive(String(data.is_active));
    setImageUrl(data.image_url || data.profile_picture || "");
  };

  const loadActivity = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId || 25;

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchActivityView(adminId, activityId, session?.accessToken);
      applyActivityData(data);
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

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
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
      setError("Please fill in title.");
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId || 25;

    if (!activity) {
      setError("Activity details missing.");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateActivity(
        {
          admin_id: adminId,
          promo_activity_id: activity.id,
          activity_id: activity.id,
          title: title.trim(),
          image_url: imageUrl,
          city: city.trim(),
          is_active: Number(isActive),
        },
        session?.accessToken
      );

      router.push(`/activities/${activity.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update activity."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!activity && !isLoading) {
    return null;
  }

  return (
    <AdminEditFormLayout
      listLabel="Activities"
      listHref="/activities"
      entityName={activity ? formatDisplayName(activity.title || activity.name) : "Activity"}
      entityHref={`/activities/${activityId}`}
      pageTitle="Update Activity"
      cancelHref={`/activities/${activityId}`}
      formId={FORM_ID}
      isLoading={isLoading}
      isSubmitting={isSubmitting}
      loadingMessage="Loading activity details..."
      onRefresh={loadActivity}
      onSubmit={handleSubmit}
      showFooterActions
      error={
        error ? (
          <div className="px-4 pt-4 md:px-6">
            <Alert variant="error" title="Unable to update activity" message={error} />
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
              placeholder="New active"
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
              key={`status-${isActive}`}
              options={[
                { value: "1", label: "Active" },
                { value: "0", label: "Inactive" },
              ]}
              placeholder="Select status"
              defaultValue={isActive}
              onChange={setIsActive}
            />
          </AdminEditFormField>

          <AdminEditFormField label="Activity Image" className="lg:col-span-4">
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
                  Image Loaded
                </span>
              </div>
            )}
          </AdminEditFormField>
        </AdminEditFormSubSection>
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
