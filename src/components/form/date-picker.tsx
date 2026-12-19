"use client";

import { useId } from "react";
import Label from "./Label";
import { CalenderIcon } from "../../icons";

type PropsType = {
  id?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  disableFuture?: boolean;
  className?: string;
};

const inputClassName =
  "h-8 w-full cursor-pointer rounded-full border appearance-none px-3 py-1 pr-8 text-[13px] focus:outline-hidden focus:ring-1 bg-transparent text-gray-800 border-gray-300 focus:border-brand-500 focus:ring-brand-500/20 dark:bg-gray-900 dark:text-white/90 dark:border-gray-700 dark:focus:border-brand-800 dark:[color-scheme:dark]";

// Local calendar date: toISOString() is UTC and would be "yesterday" before 05:30 IST.
function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function DatePicker({
  id,
  value,
  onValueChange,
  label,
  placeholder,
  disableFuture = false,
  className = "",
}: PropsType) {
  const generatedId = useId().replace(/:/g, "");
  const inputId = id ?? generatedId;

  return (
    <div className={className}>
      {label && <Label htmlFor={inputId}>{label}</Label>}

      <div className="relative">
        <input
          type="date"
          id={inputId}
          // API may send "YYYY-MM-DD HH:MM:SS"; the native input accepts only the date part.
          value={(value ?? "").slice(0, 10)}
          max={disableFuture ? localToday() : undefined}
          onChange={(e) => onValueChange?.(e.target.value)}
          onClick={(e) => e.currentTarget.showPicker?.()}
          aria-label={label ? undefined : placeholder}
          title={placeholder}
          className={inputClassName}
        />

        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
          <CalenderIcon className="size-6" />
        </span>
      </div>
    </div>
  );
}
