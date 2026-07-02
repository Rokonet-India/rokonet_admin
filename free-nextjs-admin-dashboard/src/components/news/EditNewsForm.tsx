"use client";

import AdminEditFormLayout, {
  AdminEditFormField,
  AdminEditFormSection,
  AdminEditFormSubSection,
} from "@/components/common/AdminEditFormLayout";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import NewsCategorySelect from "@/components/news/NewsCategorySelect";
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
  const [category, setCategory] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const applyNewsData = (data: NewsViewResponse) => {
    setNews(data);
    setCategory(data.category || "");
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

    if (!category.trim()) {
      setError("Please select a category.");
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
        title: news.title,
        description: news.description,
        category: category.trim(),
        source_article_link: news.source_article_link || undefined,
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
      <AdminEditFormSection hideTitle>
        <AdminEditFormSubSection hideTitle>
          <AdminEditFormField label="Category" className="lg:col-span-2">
            <NewsCategorySelect value={category} onChange={setCategory} />
          </AdminEditFormField>
        </AdminEditFormSubSection>
      </AdminEditFormSection>
    </AdminEditFormLayout>
  );
}
