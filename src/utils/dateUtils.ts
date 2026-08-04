const DISPLAY_DATE_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const DISPLAY_DATE_PATTERN = /^\d{1,2}-[A-Za-z]{3}-\d{4}$/;

function parseDisplayDateValue(value: string): Date | null {
  const trimmed = value.trim();
  const dateOnlyMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    const parsed = new Date(year, month, day);

    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  const parsed = new Date(trimmed);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

export function formatDisplayDate(
  value: string | null | undefined,
  fallback = "-"
): string {
  if (value === null || value === undefined || String(value).trim() === "") {
    return fallback;
  }

  const trimmed = String(value).trim();

  if (DISPLAY_DATE_PATTERN.test(trimmed)) {
    return trimmed;
  }

  const parsed = parseDisplayDateValue(trimmed);

  if (!parsed) {
    return trimmed;
  }

  const day = String(parsed.getDate()).padStart(2, "0");
  const month = DISPLAY_DATE_MONTHS[parsed.getMonth()];
  const year = parsed.getFullYear();

  return `${day}-${month}-${year}`;
}
