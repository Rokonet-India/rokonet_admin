"use client";

import { fetchNewsCategories } from "@/services/newsApi";
import React, { useEffect, useState } from "react";

const selectClassName =
  "h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800";

interface NewsCategorySelectProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function NewsCategorySelect({
  value,
  onChange,
  disabled = false,
  placeholder = "Select category",
}: NewsCategorySelectProps) {
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isMounted = true;

    fetchNewsCategories()
      .then((items) => {
        if (isMounted) {
          setCategories(items);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load categories."
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-1">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled || isLoading}
        className={selectClassName}
      >
        <option value="">
          {isLoading ? "Loading categories..." : placeholder}
        </option>
        {value && !categories.includes(value) ? (
          <option value={value}>{value}</option>
        ) : null}
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
      {loadError ? (
        <p className="text-xs text-error-500">{loadError}</p>
      ) : null}
    </div>
  );
}
