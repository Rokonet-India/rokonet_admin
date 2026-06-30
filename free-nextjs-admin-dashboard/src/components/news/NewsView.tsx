"use client";

import AdminDetailViewLayout, {
  AdminDetailField,
  AdminDetailSection,
} from "@/components/common/AdminDetailViewLayout";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import { getAuthSession } from "@/services/authSession";
import {
  NewsViewResponse,
  deleteNews,
  fetchNewsView,
} from "@/services/newsApi";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

interface NewsViewProps {
  newsId: number;
}

export default function NewsView({ newsId }: NewsViewProps) {
  const router = useRouter();
  const [news, setNews] = useState<NewsViewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadNews = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view news details.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchNewsView(adminId, newsId);
      setNews(data);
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

  const handleDeleteNews = async () => {
    if (!news) {
      return;
    }

    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to delete news.");
      setShowDeleteDialog(false);
      return;
    }

    setIsDeleting(true);
    setError("");

    try {
      await deleteNews({ admin_id: adminId, news_id: news.id });
      setShowDeleteDialog(false);
      router.push("/news");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete news.");
      setShowDeleteDialog(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <AdminDetailViewLayout
        listLabel="News"
        listHref="/news"
        entityName={news?.title ?? "News"}
        editHref={`/news/${newsId}/edit`}
        showActiveToggle={false}
        onDelete={() => setShowDeleteDialog(true)}
        isDeleting={isDeleting}
        createdBy={news?.created_by}
        createdOn={news?.created_on}
        updatedBy={news?.updated_by}
        updatedOn={news?.updated_on}
        isLoading={isLoading}
        error={
          error ? (
            <div className="px-4 pt-4 md:px-6">
              <Alert variant="error" title="Error" message={error} />
            </div>
          ) : undefined
        }
      >
        {news ? (
          <>
            <div className="border-b border-gray-200 px-4 py-5 dark:border-gray-800 md:px-6">
              <Badge size="sm" color="info">
                {news.category}
              </Badge>
              <p className="mt-3 text-lg font-semibold text-gray-800 dark:text-white/90">
                {news.title}
              </p>
            </div>

            <AdminDetailSection
              title="News Overview"
              iconClass="fa-regular fa-newspaper"
            >
              <AdminDetailField label="Category" value={news.category} />
              <AdminDetailField label="MR Views" value={news.mr_view_count} />
              <AdminDetailField
                label="Doctor Views"
                value={news.doctor_view_count}
              />
              <AdminDetailField label="Created On" value={news.created_on} />
            </AdminDetailSection>

            <AdminDetailSection
              title="Content"
              iconClass="fa-solid fa-align-left"
            >
              <div className="lg:col-span-4">
                <AdminDetailField label="Description">
                  <p className="whitespace-pre-wrap">
                    {news.description}
                  </p>
                </AdminDetailField>
              </div>
              {news.source_article_link ? (
                <div className="lg:col-span-4">
                  <AdminDetailField label="Source Article">
                    <a
                      href={news.source_article_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-brand-500 hover:text-brand-600 dark:text-brand-400"
                    >
                      {news.source_article_link}
                    </a>
                  </AdminDetailField>
                </div>
              ) : null}
            </AdminDetailSection>
          </>
        ) : null}
      </AdminDetailViewLayout>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Are You Sure You Want to Delete?"
        message={
          news
            ? `This will permanently delete "${news.title}".`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteNews}
        isConfirmLoading={isDeleting}
      />
    </>
  );
}
