"use client";

import Badge from "@/components/ui/badge/Badge";
import React from "react";

export const centeredCellClass = "border-b border-slate-100 px-2 py-1.5 text-center text-[13px] whitespace-nowrap text-slate-700 dark:border-slate-700/60 dark:text-slate-300";

export function formatDisplayName(name: string | null | undefined): string {
  if (!name?.trim()) {
    return "-";
  }

  return name
    .trim()
    .split(/\s+/)
    .map(
      (word) =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join(" ");
}

export function compareValues(
  aValue: string | number | null | undefined,
  bValue: string | number | null | undefined,
  direction: "asc" | "desc"
) {
  const a = aValue ?? "";
  const b = bValue ?? "";

  if (typeof a === "number" && typeof b === "number") {
    return direction === "asc" ? a - b : b - a;
  }

  const result = String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });

  return direction === "asc" ? result : -result;
}

export function ClickableStatusBadge({
  isActive,
  onClick,
}: {
  isActive: number;
  onClick: () => void;
}) {
  const isActiveStatus = isActive === 1;

  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer transition hover:opacity-80"
      title={`Filter by ${isActiveStatus ? "Active" : "Inactive"}`}
    >
      <Badge size="sm" color={isActiveStatus ? "success" : "error"}>
        {isActiveStatus ? "Active" : "Inactive"}
      </Badge>
    </button>
  );
}

export function handleSortChange<T extends string>(
  currentKey: T,
  currentDirection: "asc" | "desc",
  nextKey: string,
  setSortKey: (key: T) => void,
  setSortDirection: (direction: "asc" | "desc") => void
) {
  const key = nextKey as T;

  if (currentKey === key) {
    setSortDirection(currentDirection === "asc" ? "desc" : "asc");
    return;
  }

  setSortKey(key);
  setSortDirection("asc");
}

export function toggleStatusFilter(
  isActive: number,
  setStatusFilter: React.Dispatch<React.SetStateAction<string>>
) {
  const target = isActive === 1 ? "active" : "inactive";
  setStatusFilter((current) => (current === target ? "all" : target));
}
