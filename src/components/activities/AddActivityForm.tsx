"use client";

import SearchableSelect from "@/components/form/SearchableSelect";
import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Input from "@/components/form/input/InputField";
import Alert from "@/components/ui/alert/Alert";
import { fetchCitiesByState, fetchStatesList } from "@/services/commonApi";
import { getAuthSession } from "@/services/authSession";
import { createActivity } from "@/services/activitiesApi";
import { useRouter } from "next/navigation";
import Image from "next/image";
import React, { FormEvent, useEffect, useState } from "react";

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
  const [selectedState, setSelectedState] = useState("");
  const [city, setCity] = useState("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [apiStates, setApiStates] = useState<string[]>([]);
  const [apiCities, setApiCities] = useState<string[]>([]);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadStates = async () => {
      setIsLoadingStates(true);
      try {
        const res = await fetchStatesList();
        if (isMounted && res?.states && Array.isArray(res.states)) {
          setApiStates(res.states);
        }
      } catch {
        if (isMounted) {
          setApiStates([]);
        }
      } finally {
        if (isMounted) {
          setIsLoadingStates(false);
        }
      }
    };

    loadStates();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedState) {
      setApiCities([]);
      return;
    }

    let isMounted = true;

    const loadCities = async () => {
      setIsLoadingCities(true);
      try {
        const res = await fetchCitiesByState(selectedState);
        if (
          isMounted &&
          res?.cities &&
          Array.isArray(res.cities)
        ) {
          setApiCities(res.cities);
        }
      } catch {
        if (isMounted) {
          setApiCities([]);
        }
      } finally {
        if (isMounted) {
          setIsLoadingCities(false);
        }
      }
    };

    loadCities();

    return () => {
      isMounted = false;
    };
  }, [selectedState]);

  const handleStateChange = (nextState: string) => {
    setSelectedState(nextState);
    setCity("");
  };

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
          is_active: 1,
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

  const stateOptions = apiStates.map((s) => ({ value: s, label: s }));
  const cityOptions = apiCities.map((c) => ({ value: c, label: c }));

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
      <AdminEditFormSection title="Promo Activity Information" hideTitle>
        <AdminEditFormSubSection
          title="Basic Information"
          hideTitle
          onClear={() => {
            setTitle("");
            setSelectedState("");
            setCity("");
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

          <AdminEditFormField label="State">
            <SearchableSelect
              options={stateOptions}
              value={selectedState}
              onChange={handleStateChange}
              placeholder="Select State"
              searchPlaceholder="Search State..."
              isLoading={isLoadingStates}
              loadingMessage="Loading states..."
            />
          </AdminEditFormField>

          <AdminEditFormField label="City">
            <SearchableSelect
              options={cityOptions}
              value={city}
              onChange={setCity}
              disabled={!selectedState}
              placeholder={
                selectedState ? "Select City" : "Select State First"
              }
              searchPlaceholder="Search City..."
              isLoading={isLoadingCities}
              loadingMessage="Loading cities..."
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
