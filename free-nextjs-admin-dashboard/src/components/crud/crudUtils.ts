import { FormField } from "./types";

export function getEmptyForm(fields: FormField[]): Record<string, string> {
  return fields.reduce<Record<string, string>>((acc, field) => {
    acc[field.key] = "";
    return acc;
  }, {});
}

export function recordToForm<T extends Record<string, unknown>>(
  record: T,
  fields: FormField[]
): Record<string, string> {
  return fields.reduce<Record<string, string>>((acc, field) => {
    const value = record[field.key];
    acc[field.key] = value === undefined || value === null ? "" : String(value);
    return acc;
  }, {});
}

export function buildRecordFromForm<T extends { id: number }>(
  formData: Record<string, string>,
  fields: FormField[],
  editingItem: T | null,
  nextId: number
): T {
  const record = { ...(editingItem ?? { id: nextId }) } as Record<
    string,
    unknown
  >;

  fields.forEach((field) => {
    const rawValue = formData[field.key]?.trim() ?? "";
    if (field.type === "number") {
      record[field.key] = rawValue ? Number(rawValue) : 0;
    } else {
      record[field.key] = rawValue;
    }
  });

  if (!editingItem) {
    record.id = nextId;
  }

  return record as T;
}
