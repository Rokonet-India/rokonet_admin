"use client";

import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import TableRowActions from "@/components/common/TableRowActions";
import Select from "@/components/form/Select";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAuthSession } from "@/services/authSession";
import {
  NewsDateFilter,
  NewsItem,
  deleteNews,
  fetchNewsList,
} from "@/services/newsApi";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";

const DATE_FILTER_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "this_month", label: "This Month" },
];

export default function NewsCrud() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [dateFilter, setDateFilter] = useState<NewsDateFilter>("this_month");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [newsToDelete, setNewsToDelete] = useState<NewsItem | null>(null);

  const loadNews = useCallback(async () => {
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to view news.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const data = await fetchNewsList({
        adminId,
        page,
        pageSize: 10,
        dateFilter,
      });
      setNewsItems(data.data);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load news.");
    } finally {
      setIsLoading(false);
    }
  }, [page, dateFilter]);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const handleDateFilterChange = (value: string) => {
    setDateFilter(value as NewsDateFilter);
    setPage(1);
  };

  const handleDeleteNews = async () => {
    if (!newsToDelete) {
      return;
    }

    const item = newsToDelete;
    const session = getAuthSession();
    const adminId = session?.userId;

    if (!adminId) {
      setError("Please sign in to delete news.");
      setNewsToDelete(null);
      return;
    }

    setDeletingId(item.id);
    setError("");

    try {
      await deleteNews({ admin_id: adminId, news_id: item.id });
      setNewsToDelete(null);
      await loadNews();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete news.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageBreadcrumb pageTitle="News" showTitle={false} />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            News
          </h2>
        </div>

        <div className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6">
          {error && (
            <Alert variant="error" title="Unable to load news" message={error} />
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {isLoading
                  ? "Loading news..."
                  : `${total} article${total === 1 ? "" : "s"} listed`}
              </p>
              <div className="w-full sm:w-48">
                <p className="mb-1.5 text-xs text-gray-500 dark:text-gray-400">
                  Date filter
                </p>
                <Select
                  key={dateFilter}
                  options={DATE_FILTER_OPTIONS}
                  placeholder="Select period"
                  defaultValue={dateFilter}
                  onChange={handleDateFilterChange}
                />
              </div>
            </div>
            <Link href="/news/add">
              <Button size="sm">Add News</Button>
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-white/[0.05]">
            <div className="w-full">
              <Table className="table-fixed w-full">
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    <TableCell
                      isHeader
                      className="w-[35%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Title
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[15%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Category
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[18%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Created By
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[17%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Created On
                    </TableCell>
                    <TableCell
                      isHeader
                      className="w-[14%] px-2 py-2.5 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {isLoading ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
                      >
                        Loading news...
                      </TableCell>
                    </TableRow>
                  ) : newsItems.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
                      >
                        No news articles found for this period.
                      </TableCell>
                    </TableRow>
                  ) : (
                    newsItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                          <span
                            className="line-clamp-2 block"
                            title={item.title}
                          >
                            {item.title}
                          </span>
                        </TableCell>
                        <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                          <span className="truncate block" title={item.category}>
                            {item.category}
                          </span>
                        </TableCell>
                        <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                          <span
                            className="truncate block"
                            title={item.created_by ?? "-"}
                          >
                            {item.created_by ?? "-"}
                          </span>
                        </TableCell>
                        <TableCell className="px-2 py-3 text-start text-theme-sm text-gray-700 dark:text-gray-300">
                          <span className="truncate block" title={item.created_on}>
                            {item.created_on}
                          </span>
                        </TableCell>
                        <TableCell className="px-2 py-3 overflow-visible">
                          <TableRowActions
                            editHref={`/news/${item.id}/edit`}
                            viewHref={`/news/${item.id}`}
                            onDelete={() => setNewsToDelete(item)}
                            deleteDisabled={deletingId === item.id}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {pages > 1 && (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Page {page} of {pages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1 || isLoading}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= pages || isLoading}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(newsToDelete)}
        title="Are You Sure You Want to Delete?"
        message={
          newsToDelete
            ? `This will permanently delete "${newsToDelete.title}".`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setNewsToDelete(null)}
        onConfirm={handleDeleteNews}
        isConfirmLoading={deletingId !== null}
      />
    </div>
  );
}
