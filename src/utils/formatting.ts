export type NumberFormatOptions = {
  locale?: string;
};

export type CurrencyFormatOptions = {
  locale?: string;
  currency?: string;
  /** When true (default for formatCurrency), prefix with a short symbol-like label for ZAR (`R`). */
  zarPrefix?: boolean;
};

const DEFAULT_LOCALE = "en-ZA";
const DEFAULT_CURRENCY = "ZAR";

/**
 * Legacy ZAR display (`R 12.34`). Pass `{ zarPrefix: false }` or use `formatMoney`
 * for full Intl currency formatting.
 */
export function formatCurrency(
  value: number,
  options: CurrencyFormatOptions = {},
): string {
  const {
    locale = DEFAULT_LOCALE,
    currency = DEFAULT_CURRENCY,
    zarPrefix = currency === "ZAR",
  } = options;
  if (zarPrefix && currency === "ZAR") {
    return `R ${value.toFixed(2)}`;
  }
  return formatMoney(value, { locale, currency });
}

export function formatCurrencyWithSeparators(
  value: number,
  options: CurrencyFormatOptions = {},
): string {
  const {
    locale = DEFAULT_LOCALE,
    currency = DEFAULT_CURRENCY,
    zarPrefix = currency === "ZAR",
  } = options;
  if (zarPrefix && currency === "ZAR") {
    return `R ${value.toLocaleString(locale)}`;
  }
  return formatMoney(value, { locale, currency });
}

export function formatNumber(
  value: number | undefined,
  options: NumberFormatOptions = {},
): string {
  const { locale = DEFAULT_LOCALE } = options;
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(
    value ?? 0,
  );
}

export function formatMoney(
  value: number | undefined,
  options: CurrencyFormatOptions = {},
): string {
  const { locale = DEFAULT_LOCALE, currency = DEFAULT_CURRENCY } = options;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value ?? 0);
}

export type BooleanFormatOptions = {
  yesLabel?: string;
  noLabel?: string;
};

export function formatBoolean(
  value: boolean | null | undefined,
  options: BooleanFormatOptions = {},
): string {
  if (value === null || value === undefined) return "";
  const { yesLabel = "Yes", noLabel = "No" } = options;
  return value ? yesLabel : noLabel;
}

export function formatStatus(status: string | null | undefined): string {
  if (!status) return "";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

export function truncateText(
  text: string | null | undefined,
  maxLength = 50,
): string {
  if (!text) return "";
  return text.length > maxLength
    ? `${text.substring(0, maxLength)}...`
    : text;
}
