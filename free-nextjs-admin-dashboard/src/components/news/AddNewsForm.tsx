"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { getAuthSession } from "@/services/authSession";
import {
  AIGenerateNewsResponse,
  createNews,
  generateNewsWithAI,
} from "@/services/newsApi";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";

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
    <div className="space-y-6">
      <PageBreadcrumb
        pageTitle="Add News"
        showTitle={false}
        items={[{ label: "News", href: "/news" }]}
      />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            Add News with AI
          </h2>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6"
        >
          {error && (
            <Alert variant="error" title="Error" message={error} />
          )}
          {successMessage && (
            <Alert variant="success" title="Success" message={successMessage} />
          )}

          <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-4 dark:border-brand-500/20 dark:bg-brand-500/5">
            <h3 className="mb-4 text-sm font-semibold text-gray-800 dark:text-white/90">
              Step 1 — Generate with AI
            </h3>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5">
              <div>
                <Label>Article URL or Text</Label>
                <Input
                  type="url"
                  placeholder="https://example.com/article"
                  value={contentText}
                  onChange={(event) => setContentText(event.target.value)}
                />
              </div>
              <div>
                <Label>Industry Hint</Label>
                <TextArea
                  rows={3}
                  placeholder={DEFAULT_INDUSTRY_HINT}
                  value={industryHint}
                  onChange={setIndustryHint}
                />
              </div>
              <div>
                <Button
                  size="sm"
                  type="button"
                  disabled={isGenerating}
                  onClick={handleGenerate}
                >
                  {isGenerating ? "Generating..." : "Generate with AI"}
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-white/90">
              Step 2 — Review &amp; Save
            </h3>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>Title</Label>
                <Input
                  type="text"
                  placeholder="News title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
              </div>
              <div>
                <Label>Category</Label>
                <Input
                  type="text"
                  placeholder="Category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                />
              </div>
              <div>
                <Label>Source Article Link</Label>
                <Input
                  type="url"
                  placeholder="https://example.com/article"
                  value={sourceArticleLink}
                  onChange={(event) =>
                    setSourceArticleLink(event.target.value)
                  }
                />
              </div>
              {summary && (
                <div className="sm:col-span-2">
                  <Label>Summary (AI generated)</Label>
                  <TextArea rows={3} value={summary} onChange={setSummary} />
                </div>
              )}
              <div className="sm:col-span-2">
                <Label>Description</Label>
                <TextArea
                  rows={12}
                  placeholder="Full news content"
                  value={description}
                  onChange={setDescription}
                />
              </div>
            </div>
          </div>

          {aiMeta && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/40">
              <h4 className="mb-3 text-sm font-semibold text-gray-800 dark:text-white/90">
                AI Metadata
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {aiMeta.source && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium text-gray-800 dark:text-white/90">
                      Source:
                    </span>{" "}
                    {aiMeta.source}
                  </p>
                )}
                {aiMeta.author && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium text-gray-800 dark:text-white/90">
                      Author:
                    </span>{" "}
                    {aiMeta.author}
                  </p>
                )}
                {aiMeta.published_date && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium text-gray-800 dark:text-white/90">
                      Published:
                    </span>{" "}
                    {aiMeta.published_date}
                  </p>
                )}
                {aiMeta.sentiment && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium text-gray-800 dark:text-white/90">
                      Sentiment:
                    </span>{" "}
                    {aiMeta.sentiment}
                  </p>
                )}
                {aiMeta.impact_level && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium text-gray-800 dark:text-white/90">
                      Impact:
                    </span>{" "}
                    {aiMeta.impact_level}
                  </p>
                )}
              </div>
              {aiMeta.key_points && aiMeta.key_points.length > 0 && (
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
              )}
              {aiMeta.tags && aiMeta.tags.length > 0 && (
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
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            <Link href="/news">
              <Button size="sm" variant="outline" type="button">
                Cancel
              </Button>
            </Link>
            <Button size="sm" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create News"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
