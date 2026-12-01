const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const LOCAL_TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
const DEFAULT_LOCALE = "en-ZA";

export type DateFormatOptions = {
  locale?: string;
  timeZone?: string;
};

export function parseDateValue(value: string | Date): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (DATE_ONLY_PATTERN.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(
  value: string | Date | null | undefined,
  options: DateFormatOptions = {},
): string {
  if (!value) {
    return "";
  }

  const { locale = DEFAULT_LOCALE, timeZone = LOCAL_TIME_ZONE } = options;
  const date = parseDateValue(value);
  return date?.toLocaleDateString(locale, { timeZone }) ?? "";
}

export function formatDateExtended(
  value: string | Date | null | undefined,
  options: DateFormatOptions = {},
): string {
  if (!value) {
    return "";
  }

  const { locale = DEFAULT_LOCALE, timeZone = LOCAL_TIME_ZONE } = options;
  const date = parseDateValue(value);
  return (
    date?.toLocaleDateString(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone,
    }) ?? ""
  );
}

export function formatDateTime(
  value: string | Date | null | undefined,
  fallback = "",
  options: DateFormatOptions = {},
): string {
  if (!value) {
    return fallback;
  }

  const { locale = DEFAULT_LOCALE, timeZone = LOCAL_TIME_ZONE } = options;
  const date = parseDateValue(value);
  return (
    date?.toLocaleString(locale, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone,
    }) ?? fallback
  );
}

export function formatDateTimeShort(
  value: string | Date | null | undefined,
  fallback = "-",
  options: DateFormatOptions = {},
): string {
  if (!value) {
    return fallback;
  }

  const { locale = DEFAULT_LOCALE, timeZone = LOCAL_TIME_ZONE } = options;
  const date = parseDateValue(value);
  return (
    date?.toLocaleString(locale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone,
    }) ?? fallback
  );
}

export function formatDateInput(value: Date): string {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, "0");
  const day = `${value.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}
