export const BLOOD_GROUP_OPTIONS = [
  { value: "A+", label: "A+" },
  { value: "A-", label: "A-" },
  { value: "B+", label: "B+" },
  { value: "B-", label: "B-" },
  { value: "AB+", label: "AB+" },
  { value: "AB-", label: "AB-" },
  { value: "O+", label: "O+" },
  { value: "O-", label: "O-" },
] as const;

export function getBloodGroupSelectOptions(existingValue?: string | null) {
  const normalized = existingValue?.trim();

  if (
    normalized &&
    !BLOOD_GROUP_OPTIONS.some((option) => option.value === normalized)
  ) {
    return [{ value: normalized, label: normalized }, ...BLOOD_GROUP_OPTIONS];
  }

  return [...BLOOD_GROUP_OPTIONS];
}
