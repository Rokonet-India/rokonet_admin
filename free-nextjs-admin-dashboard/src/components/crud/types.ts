import React from "react";

export type FieldType =
  | "text"
  | "email"
  | "tel"
  | "number"
  | "date"
  | "select"
  | "textarea";

export interface FormField {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: { value: string; label: string }[];
  colSpan?: 1 | 2;
}

export interface Column<T> {
  key: keyof T;
  label: string;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
}

export type CrudEntityKey = "doctor" | "mr" | "news";

export interface CrudEntityConfig<T extends { id: number }> {
  key: CrudEntityKey;
  basePath: string;
  pageTitle: string;
  entityName: string;
  columns: Column<T>[];
  fields: FormField[];
  getRecordLabel: (item: T) => string;
}
