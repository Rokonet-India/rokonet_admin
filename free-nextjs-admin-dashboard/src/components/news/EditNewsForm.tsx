"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { getAuthSession } from "@/services/authSession";
import {
  NewsViewResponse,
  fetchNewsView,
  updateNews,
} from "@/services/newsApi";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useCallback, useEffect, useState } from "react";

interface EditNewsFormProps {
  newsId: number;
}

const FORM_ID = "update-news-form";

export default function EditNewsForm({ newsId }: EditNewsFormProps) {
  const router = useRouter();
  const [news, setNews] = useState<NewsViewResponse | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [sourceArticleLink, setSourceArticleLink] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const applyNewsData = (data: NewsViewResponse) => {
    setNews(data);
    setTitle(data.title);
    setDescription(data.description);
    setCategory(data.category || "");
    setSourceArticleLink(data.source_article_link || "");
  };

  const loadNews = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to edit news.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchNewsView(adminId, newsId);
      applyNewsData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load news details."
      );
    } finally {
      setIsLoading(false);
    }
  }, [newsId]);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  useEffect(() => {
    if (!isLoading && error && error.includes("sign in")) {
      router.replace("/signin");
    }
  }, [isLoading, error, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!title.trim() || !description.trim()) {
      setError("Please fill in title and description.");
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId || !news) {
      setError("Please sign in to update news.");
      return;
    }

    setIsSubmitting(true);

    try {
      await updateNews({
        admin_id: adminId,
        news_id: news.id,
        title: title.trim(),
        description: description.trim(),
        category: category.trim() || undefined,
        source_article_link: sourceArticleLink.trim() || undefined,
      });

      router.push(`/news/${news.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update news.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!news && !isLoading) {
    return (
      <div className="space-y-4">
        <nav className="text-sm text-gray-500 dark:text-gray-400">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-brand-500">
                Home
              </Link>
            </li>
            <li>
              <i className="fa-solid fa-chevron-right text-[10px] text-gray-400" />
            </li>
            <li>
              <Link href="/news" className="hover:text-brand-500">
                News
              </Link>
            </li>
          </ol>
        </nav>
        {error ? (
          <Alert variant="error" title="Unable to load news" message={error} />
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            News not found.
          </p>
        )}
        <Link href="/news">
          <Button size="sm" variant="outline">
            Back to News
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <AdminEditFormLayout
      listLabel="News"
      listHref="/news"
      entityName={news?.title ?? "News"}
      entityHref={`/news/${newsId}`}
      pageTitle="Update News"
      cancelHref={`/news/${newsId}`}
      formId={FORM_ID}
      isLoading={isLoading}
      isSubmitting={isSubmitting}
      loadingMessage="Loading news details..."
      onRefresh={loadNews}
      onSubmit={handleSubmit}
      showFooterActions
      error={
        error ? (
          <div className="px-4 pt-4 md:px-6">
            <Alert variant="error" title="Unable to update news" message={error} />
          </div>
        ) : undefined
      }
    >
      <AdminEditFormSection title="News Details">
        <AdminEditFormSubSection
          title="Basic Information"
          onClear={() => {
            setTitle("");
            setCategory("");
            setSourceArticleLink("");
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
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
