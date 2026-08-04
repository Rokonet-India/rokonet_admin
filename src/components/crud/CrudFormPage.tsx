"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import CrudFormFields from "@/components/crud/CrudFormFields";
import {
  buildRecordFromForm,
  getEmptyForm,
  recordToForm,
} from "@/components/crud/crudUtils";
import { CrudEntityKey } from "@/components/crud/types";
import Button from "@/components/ui/button/Button";
import { crudConfigs } from "@/config/crudConfigs";
import { isValidPhone, PHONE_ERROR_MESSAGE } from "@/lib/phoneValidation";
import { useCrudData } from "@/context/CrudDataContext";
import { Doctor, MR, News } from "@/data/dummyData";
import { useEffect, useState } from "react";

interface CrudFormPageProps {
  entityKey: CrudEntityKey;
  mode: "add" | "edit";
  recordId?: number;
}

export default function CrudFormPage({
  entityKey,
  mode,
  recordId,
}: CrudFormPageProps) {
  const router = useRouter();
  const config = crudConfigs[entityKey];
  const { getItem, getNextId, addItem, updateItem } = useCrudData();
  const editingItem =
    mode === "edit" && recordId ? getItem(entityKey, recordId) : undefined;

  const [formData, setFormData] = useState<Record<string, string>>(() =>
    editingItem
      ? recordToForm(
          editingItem as unknown as Record<string, unknown>,
          config.fields
        )
      : getEmptyForm(config.fields)
  );

  useEffect(() => {
    if (mode === "edit" && recordId && !editingItem) {
      router.replace(config.basePath);
    }
  }, [mode, recordId, editingItem, router, config.basePath]);

  if (mode === "edit" && recordId && !editingItem) {
    return null;
  }

  const pageHeading =
    mode === "add" ? `Add ${config.entityName}` : `Edit ${config.entityName}`;

  const handleFieldChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    const missingField = config.fields.find(
      (field) => !formData[field.key]?.trim()
    );

    if (missingField) {
      alert(`Please fill in ${missingField.label}.`);
      return;
    }

    const invalidPhoneField = config.fields.find(
      (field) =>
        field.type === "tel" &&
        formData[field.key]?.trim() &&
        !isValidPhone(formData[field.key].trim())
    );

    if (invalidPhoneField) {
      alert(PHONE_ERROR_MESSAGE);
      return;
    }

    const record = buildRecordFromForm(
      formData,
      config.fields,
      (editingItem as { id: number } | null) ?? null,
      getNextId(entityKey)
    );

    if (mode === "edit" && editingItem) {
      updateItem(entityKey, record as Doctor | MR | News);
    } else {
      addItem(entityKey, record as Doctor | MR | News);
    }

    router.push(config.basePath);
  };

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        pageTitle={pageHeading}
        showTitle={false}
        items={[{ label: config.pageTitle, href: config.basePath }]}
      />

      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center px-6 py-5">
          <h2 className="w-full text-center text-xl font-semibold text-gray-800 dark:text-white/90">
            {pageHeading}
          </h2>
        </div>

        <div className="space-y-6 border-t border-gray-100 p-4 dark:border-gray-800 sm:p-6">
          <CrudFormFields
            fields={config.fields}
            formData={formData}
            formKey={`${entityKey}-${mode}-${recordId ?? "new"}`}
            onFieldChange={handleFieldChange}
          />

          <div className="flex items-center justify-end gap-3">
            <Link href={config.basePath}>
              <Button size="sm" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button size="sm" onClick={handleSave}>
              {mode === "edit" ? "Update" : "Create"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
