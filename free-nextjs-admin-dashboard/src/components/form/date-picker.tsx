"use client";

import { useEffect, useId, useRef } from "react";
import flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.css";
import Label from "./Label";
import { CalenderIcon } from "../../icons";
import type { Instance } from "flatpickr/dist/types/instance";
import Hook = flatpickr.Options.Hook;
import DateOption = flatpickr.Options.DateOption;

type PropsType = {
  id?: string;
  mode?: "single" | "multiple" | "range" | "time";
  value?: string;
  onValueChange?: (value: string) => void;
  onChange?: Hook | Hook[];
  defaultDate?: DateOption;
  label?: string;
  placeholder?: string;
  maxDate?: DateOption;
  disableFuture?: boolean;
  className?: string;
};

const inputClassName =
  "h-11 w-full cursor-pointer rounded-lg border appearance-none px-4 py-2.5 pr-11 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-brand-500/20 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:border-gray-700 dark:focus:border-brand-800";

export default function DatePicker({
  id,
  mode,
  value,
  onValueChange,
  onChange,
  label,
  defaultDate,
  placeholder,
  maxDate,
  disableFuture = false,
  className = "",
}: PropsType) {
  const generatedId = useId().replace(/:/g, "");
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const flatpickrRef = useRef<Instance | null>(null);

  useEffect(() => {
    if (!inputRef.current) {
      return;
    }

    flatpickrRef.current = flatpickr(inputRef.current, {
      mode: mode || "single",
      monthSelectorType: "static",
      dateFormat: "Y-m-d",
      defaultDate: value || defaultDate || undefined,
      maxDate: disableFuture ? "today" : maxDate,
      onChange: (selectedDates, dateStr, instance) => {
        onValueChange?.(dateStr);
        if (onChange) {
          if (Array.isArray(onChange)) {
            onChange.forEach((handler) =>
              handler(selectedDates, dateStr, instance)
            );
          } else {
            onChange(selectedDates, dateStr, instance);
          }
        }
      },
    });

    return () => {
      flatpickrRef.current?.destroy();
      flatpickrRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const instance = flatpickrRef.current;
    if (!instance) {
      return;
    }

    const currentValue = instance.input.value;
    if (value === currentValue) {
      return;
    }

    if (value) {
      instance.setDate(value, false);
    } else {
      instance.clear();
    }
  }, [value]);

  return (
    <div className={className}>
      {label && <Label htmlFor={inputId}>{label}</Label>}

      <div className="relative">
        <input
          ref={inputRef}
          id={inputId}
          readOnly
          placeholder={placeholder}
          className={inputClassName}
        />

        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
          <CalenderIcon className="size-6" />
        </span>
      </div>
    </div>
  );
}
