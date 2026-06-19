"use client";

import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import TextArea from "@/components/form/input/TextArea";
import Select from "@/components/form/Select";
import { FormField } from "./types";

interface CrudFormFieldsProps {
  fields: FormField[];
  formData: Record<string, string>;
  formKey: string;
  onFieldChange: (key: string, value: string) => void;
}

export default function CrudFormFields({
  fields,
  formData,
  formKey,
  onFieldChange,
}: CrudFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
      {fields.map((field) => (
        <div
          key={field.key}
          className={field.colSpan === 2 ? "sm:col-span-2" : "col-span-1"}
        >
          <Label>{field.label}</Label>
          {field.type === "textarea" ? (
            <TextArea
              placeholder={field.placeholder}
              rows={4}
              value={formData[field.key] ?? ""}
              onChange={(value) => onFieldChange(field.key, value)}
            />
          ) : field.type === "select" ? (
            <Select
              key={`${formKey}-${field.key}-${formData[field.key]}`}
              options={field.options ?? []}
              placeholder={field.placeholder ?? `Select ${field.label}`}
              defaultValue={formData[field.key] ?? ""}
              onChange={(value) => onFieldChange(field.key, value)}
            />
          ) : (
            <Input
              key={`${formKey}-${field.key}`}
              type={field.type}
              placeholder={field.placeholder}
              defaultValue={formData[field.key] ?? ""}
              onChange={(event) => onFieldChange(field.key, event.target.value)}
            />
          )}
        </div>
      ))}
    </div>
  );
}
