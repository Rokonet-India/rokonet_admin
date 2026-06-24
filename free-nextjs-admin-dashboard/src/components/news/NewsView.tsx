"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { getAuthSession } from "@/services/authSession";
import { NewsViewResponse, fetchNewsView } from "@/services/newsApi";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

interface NewsViewProps {
  newsId: number;
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  const display =
    value === null || value === undefined || value === ""
      ? "—"
      : String(value);

  return (
    <div>
      <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-800 dark:text-white/90">
        {display}
      </p>
    </div>
  );
}

export default function NewsView({ newsId }: NewsViewProps) {
  const router = useRouter();
  const [news, setNews] = useState<NewsViewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view news details.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    fetchNewsView(adminId, newsId)
      .then((data) => {
        if (isMounted) {
          setNews(data);
        }
      })
      .catch((err) => {
        if (!isMounted) {
          return;
        }

        setError(
          err instanceof Error ? err.message : "Failed to load news details."
        );
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [newsId]);

  useEffect(() => {
    if (!isLoading && error && error.includes("sign in")) {
      router.replace("/signin");
    }
  }, [isLoading, error, router]);

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        pageTitle="View News"
        showTitle={false}
        items={[{ label: "News", href: "/news" }]}
      />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            View News
          </h2>
        </div>

        <div className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6">
          {error && (
            <Alert variant="error" title="Unable to load news" message={error} />
          )}

          {isLoading ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Loading news details...
            </p>
          ) : !news && !isLoading ? (
            <div className="space-y-4">
              <Alert
                variant="error"
                title="Unable to load news"
                message={error || "News not found."}
              />
              <Link href="/news">
                <Button size="sm" variant="outline">
                  Back to News
                </Button>
              </Link>
            </div>
          ) : news ? (
            <>
              <div>
                <Badge size="sm" color="info">
                  {news.category}
                </Badge>
                <h3 className="mt-3 text-lg font-semibold text-gray-800 dark:text-white/90">
                  {news.title}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <DetailItem label="MR Views" value={news.mr_view_count} />
                <DetailItem
                  label="Doctor Views"
                  value={news.doctor_view_count}
                />
                <DetailItem label="Created By" value={news.created_by} />
                <DetailItem label="Updated By" value={news.updated_by} />
                <DetailItem label="Created On" value={news.created_on} />
                <DetailItem label="Updated On" value={news.updated_on} />
              </div>

              <div>
                <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">
                  Description
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                  {news.description}
                </p>
              </div>

              {news.source_article_link && (
                <div>
                  <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                    Source Article
                  </p>
                  <a
                    href={news.source_article_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
                  >
                    {news.source_article_link}
                  </a>
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <Link href="/news">
                  <Button size="sm" variant="outline">
                    Back
                  </Button>
                </Link>
                <Link href={`/news/${news.id}/edit`}>
                  <Button size="sm">Edit</Button>
                </Link>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
