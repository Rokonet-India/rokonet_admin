"use client";

import AdminListPageLayout, {
  filterSelectClass,
} from "@/components/common/AdminListPageLayout";
import AdminListPagination from "@/components/common/AdminListPagination";
import AdminListTable from "@/components/common/AdminListTable";
import {
  centeredCellClass,
  compareValues,
  handleSortChange,
} from "@/components/common/adminListUtils";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import TableRowActions from "@/components/common/TableRowActions";
import Alert from "@/components/ui/alert/Alert";
import {
  TableCell,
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
import React, { useCallback, useEffect, useMemo, useState } from "react";

type NewsSortKey =
  | "title"
  | "category"
  | "created_by"
  | "created_on"
  | "doctor_views"
  | "mr_views";

function getNewsSortValue(item: NewsItem, key: NewsSortKey) {
  switch (key) {
    case "title":
      return item.title;
    case "category":
      return item.category;
    case "created_by":
      return item.created_by ?? "";
    case "created_on":
      return item.created_on;
    case "doctor_views":
      return item.doctor_view_count ?? 0;
    case "mr_views":
      return item.mr_view_count ?? 0;
    default:
      return "";
  }
}

export default function NewsCrud() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [total, setTotal] = useState(0);
  const [dateFilter, setDateFilter] = useState<NewsDateFilter>("this_month");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [newsToDelete, setNewsToDelete] = useState<NewsItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortKey, setSortKey] = useState<NewsSortKey>("created_on");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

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
        page: 1,
        pageSize: 1000,
        dateFilter,
      });
      setNewsItems(data.data);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load news.");
    } finally {
      setIsLoading(false);
    }
  }, [dateFilter]);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const categoryOptions = useMemo(() => {
    const categories = newsItems
      .map((item) => item.category?.trim())
      .filter((category): category is string => Boolean(category));

    return Array.from(new Set(categories)).sort((a, b) => a.localeCompare(b));
  }, [newsItems]);

  const filteredNews = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return newsItems.filter((item) => {
      const matchesSearch =
        !query ||
        [item.title, item.category, item.created_by, item.description].some(
          (field) => field?.toLowerCase().includes(query)
        );

      const matchesCategory =
        categoryFilter === "all" ||
        item.category?.trim().toLowerCase() === categoryFilter.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [newsItems, searchQuery, categoryFilter]);

  const sortedNews = useMemo(() => {
    const sorted = [...filteredNews];

    sorted.sort((a, b) =>
      compareValues(
        getNewsSortValue(a, sortKey),
        getNewsSortValue(b, sortKey),
        sortDirection
      )
    );

    return sorted;
  }, [filteredNews, sortKey, sortDirection]);

  const paginatedNews = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedNews.slice(start, start + pageSize);
  }, [sortedNews, page, pageSize]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, categoryFilter, dateFilter, pageSize]);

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
    <>
      <AdminListPageLayout
        pageTitle="News"
        createHref="/news/add"
        createLabel="Create News"
        onRefresh={loadNews}
        isLoading={isLoading}
        total={total}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        showStatusFilter={false}
        secondaryAction={
          <Link
            href="/news/add"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600"
          >
            <i className="fa-solid fa-wand-magic-sparkles" />
            Create with AI
          </Link>
        }
        toolbarExtra={
          <>
            <select
              value={dateFilter}
              onChange={(event) => {
                setDateFilter(event.target.value as NewsDateFilter);
              }}
              className={filterSelectClass}
            >
              <option value="today">Today</option>
              <option value="this_month">This Month</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className={filterSelectClass}
            >
              <option value="all">All Categories</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </>
        }
        error={
          error ? (
            <Alert variant="error" title="Unable to load news" message={error} />
          ) : undefined
        }
        footer={
          <AdminListPagination
            page={page}
            pageSize={pageSize}
            totalItems={sortedNews.length}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            isLoading={isLoading}
          />
        }
      >
        <AdminListTable
          columns={[
            { key: "sr_no", label: "Sr. No", align: "center" },
            { key: "title", label: "Title", sortable: true, align: "center" },
            {
              key: "category",
              label: "Category",
              sortable: true,
              align: "center",
            },
            {
              key: "created_by",
              label: "Created By",
              sortable: true,
              align: "center",
            },
            {
              key: "created_on",
              label: "Created On",
              sortable: true,
              align: "center",
            },
            {
              key: "doctor_views",
              label: "Doctor Views",
              sortable: true,
              align: "center",
            },
            {
              key: "mr_views",
              label: "MR Views",
              sortable: true,
              align: "center",
            },
            { key: "actions", label: "Actions", align: "center" },
          ]}
          colSpan={8}
          isLoading={isLoading}
          isEmpty={!isLoading && sortedNews.length === 0}
          loadingMessage="Loading news..."
          emptyMessage="No news articles found for this period."
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={(key) =>
            handleSortChange(
              sortKey,
              sortDirection,
              key,
              setSortKey,
              setSortDirection
            )
          }
        >
          {paginatedNews.map((item, index) => {
            const serialNumber = (page - 1) * pageSize + index + 1;

            return (
              <TableRow key={item.id}>
                <TableCell className={centeredCellClass}>
                  {serialNumber}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <span className="line-clamp-2 font-medium" title={item.title}>
                    {item.title}
                  </span>
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {item.category}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {item.created_by ?? "-"}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {item.created_on}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {item.doctor_view_count ?? 0}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  {item.mr_view_count ?? 0}
                </TableCell>
                <TableCell className={centeredCellClass}>
                  <div className="flex justify-center">
                    <TableRowActions
                      viewHref={`/news/${item.id}`}
                      editHref={`/news/${item.id}/edit`}
                      onDelete={() => setNewsToDelete(item)}
                      deleteDisabled={deletingId === item.id}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </AdminListTable>
      </AdminListPageLayout>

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
    </>
  );
}
