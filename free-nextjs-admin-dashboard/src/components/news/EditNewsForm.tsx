"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Label from "@/components/form/Label";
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
import React, { FormEvent, useEffect, useState } from "react";

interface EditNewsFormProps {
  newsId: number;
}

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

  useEffect(() => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to edit news.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    fetchNewsView(adminId, newsId)
      .then((data) => {
        if (!isMounted) {
          return;
        }

        setNews(data);
        setTitle(data.title);
        setDescription(data.description);
        setCategory(data.category || "");
        setSourceArticleLink(data.source_article_link || "");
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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageBreadcrumb
          pageTitle="Edit News"
          showTitle={false}
          items={[{ label: "News", href: "/news" }]}
        />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading news details...
        </p>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="space-y-6">
        <PageBreadcrumb
          pageTitle="Edit News"
          showTitle={false}
          items={[{ label: "News", href: "/news" }]}
        />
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
    <div className="space-y-6">
      <PageBreadcrumb
        pageTitle="Edit News"
        showTitle={false}
        items={[
          { label: "News", href: "/news" },
          { label: news.title, href: `/news/${news.id}` },
        ]}
      />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            Edit News
          </h2>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6"
        >
          {error && (
            <Alert variant="error" title="Unable to update news" message={error} />
          )}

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
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <TextArea
                rows={14}
                placeholder="Full news content"
                value={description}
                onChange={setDescription}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Link href={`/news/${news.id}`}>
              <Button size="sm" variant="outline" type="button">
                Cancel
              </Button>
            </Link>
            <Button size="sm" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating..." : "Update"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
