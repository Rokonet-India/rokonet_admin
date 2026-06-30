"use client";

import React, { useState } from "react";
import Link from "next/link";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { CrudEntityConfig } from "@/components/crud/types";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCrudData } from "@/context/CrudDataContext";

interface CrudManagerProps<T extends { id: number }> {
  config: CrudEntityConfig<T>;
}

export default function CrudManager<T extends { id: number }>({
  config,
}: CrudManagerProps<T>) {
  const { getItems, deleteItem } = useCrudData();
  const items = getItems(config.key) as unknown as T[];
  const [itemToDelete, setItemToDelete] = useState<T | null>(null);

  const handleConfirmDelete = () => {
    if (!itemToDelete) {
      return;
    }

    deleteItem(config.key, itemToDelete.id);
    setItemToDelete(null);
  };

  const renderStatusBadge = (value: unknown) => {
    const status = String(value);
    const color =
      status === "Active" || status === "Published"
        ? "success"
        : status === "Draft"
          ? "warning"
          : "error";

    return (
      <Badge size="sm" color={color}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <PageBreadcrumb pageTitle={config.pageTitle} showTitle={false} />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            {config.pageTitle}
          </h2>
        </div>

        <div className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {items.length} {config.entityName.toLowerCase()}
              {items.length === 1 ? "" : "s"} listed
            </p>
            <Link href={`${config.basePath}/add`}>
              <Button size="sm">Add {config.entityName}</Button>
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-white/[0.05]">
            <div className="max-w-full overflow-x-auto">
              <Table>
                <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                  <TableRow>
                    {config.columns.map((column) => (
                      <TableCell
                        key={String(column.key)}
                        isHeader
                        className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                      >
                        {column.label}
                      </TableCell>
                    ))}
                    <TableCell
                      isHeader
                      className="px-5 py-3 text-start text-theme-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {items.length === 0 ? (
                    <TableRow>
                      <TableCell className="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                        <span className="block">
                          No records found. Click &quot;Add {config.entityName}
                          &quot; to create one.
                        </span>
                      </TableCell>
                    </TableRow>
                  ) : (
                    items.map((item) => (
                      <TableRow key={item.id}>
                        {config.columns.map((column) => {
                          const value = item[column.key];
                          return (
                            <TableCell
                              key={String(column.key)}
                              className="px-5 py-4 text-start text-theme-sm text-gray-700 dark:text-gray-300"
                            >
                              {column.render
                                ? column.render(value, item)
                                : column.key === "status"
                                  ? renderStatusBadge(value)
                                  : String(value ?? "-")}
                            </TableCell>
                          );
                        })}
                        <TableCell className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Link href={`${config.basePath}/${item.id}/edit`}>
                              <Button size="sm" variant="outline">
                                Edit
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setItemToDelete(item)}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(itemToDelete)}
        title="Are You Sure You Want to Delete?"
        message={
          itemToDelete
            ? `This will permanently delete "${config.getRecordLabel(itemToDelete)}".`
            : undefined
        }
        cancelText="Cancel"
        confirmText="Delete"
        variant="danger"
        onCancel={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
