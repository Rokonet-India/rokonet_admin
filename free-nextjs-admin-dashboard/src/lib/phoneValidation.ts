export const PHONE_REGEX = /^[6-9]\d{9}$/;

export const PHONE_ERROR_MESSAGE =
  "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.";

export function sanitizePhoneInput(value: string): string {
  const digits = value.replace(/\D/g, "");

  if (!digits) {
    return "";
  }

  if (!/^[6-9]/.test(digits)) {
    return "";
  }

  return digits.slice(0, 10);
}

export function normalizePhoneValue(value: string): string {
  let digits = value.replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return sanitizePhoneInput(digits);
}

export function isValidPhone(value: string): boolean {
  return PHONE_REGEX.test(value.trim());
}
