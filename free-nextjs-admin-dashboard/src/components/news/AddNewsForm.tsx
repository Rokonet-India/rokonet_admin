"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Alert from "@/components/ui/alert/Alert";
import { getAuthSession } from "@/services/authSession";
import {
  AIGenerateNewsResponse,
  createNews,
  generateNewsWithAI,
} from "@/services/newsApi";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";

const FORM_ID = "create-news-form";

const DEFAULT_INDUSTRY_HINT =
  "Pharma medical. Generate the title, summary, and full content in Marathi. Do not translate to English.";

export default function AddNewsForm() {
  const router = useRouter();
  const [contentText, setContentText] = useState("");
  const [industryHint, setIndustryHint] = useState(DEFAULT_INDUSTRY_HINT);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [sourceArticleLink, setSourceArticleLink] = useState("");
  const [summary, setSummary] = useState("");
  const [aiMeta, setAiMeta] = useState<AIGenerateNewsResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleGenerate = async () => {
    setError("");
    setSuccessMessage("");

    if (!contentText.trim()) {
      setError("Please enter an article URL or text to generate news.");
      return;
    }

    setIsGenerating(true);

    try {
      const response = await generateNewsWithAI({
        content_type: "news",
        content_text: contentText.trim(),
        industry_hint: industryHint.trim() || DEFAULT_INDUSTRY_HINT,
      });

      setTitle(response.title);
      setDescription(response.content);
      setCategory(response.category || "");
      setSummary(response.summary || "");
      setSourceArticleLink(
        response.source_article_link || contentText.trim()
      );
      setAiMeta(response);
      setSuccessMessage("News generated successfully. Review and save.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate news with AI."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!title.trim() || !description.trim() || !contentText.trim()) {
      setError("Please generate news with AI or fill in title and description.");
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
      const response = await createNews({
        admin_id: adminId,
        title: title.trim(),
        description: description.trim(),
        category: category.trim() || undefined,
        content_text: contentText.trim(),
        source_article_link:
          sourceArticleLink.trim() || contentText.trim(),
      });

      setSuccessMessage(response.message || "News created successfully.");
      router.push("/news");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create news.");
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
      submitLabel="Create"
      submittingLabel="Creating..."
      onSubmit={handleSubmit}
      error={
        <>
          {error ? (
            <div className="px-4 pt-4 md:px-6">
              <Alert variant="error" title="Error" message={error} />
            </div>
          ) : null}
          {successMessage ? (
            <div className="px-4 pt-4 md:px-6">
              <Alert variant="success" title="Success" message={successMessage} />
            </div>
          ) : null}
        </>
      }
    >
      <AdminEditFormSection title="Generate with AI">
        <AdminEditFormSubSection
          title="Article Input"
          onClear={() => {
            setContentText("");
            setIndustryHint(DEFAULT_INDUSTRY_HINT);
          }}
        >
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
          <AdminEditFormField label="Industry Hint" className="lg:col-span-2">
            <TextArea
              rows={3}
              placeholder={DEFAULT_INDUSTRY_HINT}
              value={industryHint}
              onChange={setIndustryHint}
            />
          </AdminEditFormField>
          <div className="lg:col-span-4">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <i className="fa-solid fa-wand-magic-sparkles" />
              {isGenerating ? "Generating..." : "Generate with AI"}
            </button>
          </div>
        </AdminEditFormSubSection>
      </AdminEditFormSection>

      <AdminEditFormSection title="Review & Save">
        <AdminEditFormSubSection
          title="Basic Information"
          onClear={() => {
            setTitle("");
            setCategory("");
            setSourceArticleLink("");
            setSummary("");
          }}
        >
          <AdminEditFormField label="Title" required className="lg:col-span-2">
            <Input
              type="text"
              placeholder="News title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Category">
            <Input
              type="text"
              placeholder="Category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            />
          </AdminEditFormField>
          <AdminEditFormField label="Source Article Link">
            <Input
              type="url"
              placeholder="https://example.com/article"
              value={sourceArticleLink}
              onChange={(event) => setSourceArticleLink(event.target.value)}
            />
          </AdminEditFormField>
          {summary ? (
            <AdminEditFormField label="Summary (AI generated)" className="lg:col-span-4">
              <TextArea rows={3} value={summary} onChange={setSummary} />
            </AdminEditFormField>
          ) : null}
        </AdminEditFormSubSection>

        <AdminEditFormSubSection
          title="Content"
          onClear={() => setDescription("")}
        >
          <AdminEditFormField label="Description" required className="lg:col-span-4">
            <TextArea
              rows={14}
              placeholder="Full news content"
              value={description}
              onChange={setDescription}
            />
          </AdminEditFormField>
        </AdminEditFormSubSection>

        {aiMeta ? (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/40">
            <h4 className="mb-3 text-sm font-semibold text-gray-800 dark:text-white/90">
              AI Metadata
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {aiMeta.source ? (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium text-gray-800 dark:text-white/90">
                    Source:
                  </span>{" "}
                  {aiMeta.source}
                </p>
              ) : null}
              {aiMeta.author ? (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium text-gray-800 dark:text-white/90">
                    Author:
                  </span>{" "}
                  {aiMeta.author}
                </p>
              ) : null}
              {aiMeta.published_date ? (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium text-gray-800 dark:text-white/90">
                    Published:
                  </span>{" "}
                  {aiMeta.published_date}
                </p>
              ) : null}
              {aiMeta.sentiment ? (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium text-gray-800 dark:text-white/90">
                    Sentiment:
                  </span>{" "}
                  {aiMeta.sentiment}
                </p>
              ) : null}
              {aiMeta.impact_level ? (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <span className="font-medium text-gray-800 dark:text-white/90">
                    Impact:
                  </span>{" "}
                  {aiMeta.impact_level}
                </p>
              ) : null}
            </div>
            {aiMeta.key_points && aiMeta.key_points.length > 0 ? (
              <div className="mt-3">
                <p className="mb-1 text-xs font-medium text-gray-800 dark:text-white/90">
                  Key Points
                </p>
                <ul className="list-inside list-disc space-y-1 text-sm text-gray-600 dark:text-gray-400">
                  {aiMeta.key_points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {aiMeta.tags && aiMeta.tags.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {aiMeta.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-gray-200 px-2.5 py-1 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
