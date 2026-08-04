"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Input from "@/components/form/input/InputField";
import Alert from "@/components/ui/alert/Alert";
import NewsCategorySelect from "@/components/news/NewsCategorySelect";
import { getAuthSession } from "@/services/authSession";
import { generateAndSaveNewsWithAI } from "@/services/newsApi";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";

const FORM_ID = "create-news-form";

export default function AddNewsForm() {
  const router = useRouter();
  const [contentText, setContentText] = useState("");
  const [category, setCategory] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!contentText.trim()) {
      setError("Please enter an article URL or text.");
      return;
    }

    if (!category.trim()) {
      setError("Please select a category.");
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to create news.");
      return;
    }

    setIsSubmitting(true);

    try {
      await generateAndSaveNewsWithAI({
        admin_id: adminId,
        content_text: contentText.trim(),
        category: category.trim(),
      });

      router.push("/news");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate and save news."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminEditFormLayout
      listLabel="News"
      listHref="/news"
      entityName=""
      entityHref="/news"
      pageTitle="Create News"
      cancelHref="/news"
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
            <Alert variant="error" title="Error" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection hideTitle>
        <AdminEditFormSubSection hideTitle>
          <AdminEditFormField
            label="Article URL or Text"
            required
            className="lg:col-span-2"
          >
            <Input
              type="url"
              placeholder="https://example.com/article"
              value={contentText}
              onChange={(event) => setContentText(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Categories" className="lg:col-span-2">
            <NewsCategorySelect value={category} onChange={setCategory} />
          </AdminEditFormField>
        </AdminEditFormSubSection>
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
