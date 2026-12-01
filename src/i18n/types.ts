export type MessageParams = Record<string, string | number | boolean | null | undefined>;

/** Flat message catalog keyed by dotted ids (`browse.exportExcel`). */
export type MessageCatalog = Record<string, string>;

export type TranslateFn = (key: string, params?: MessageParams) => string;

export type FormatLocaleOptions = {
  locale?: string;
  currency?: string;
};

export type I18nApi = {
  locale: string;
  messages: MessageCatalog;
  t: TranslateFn;
  formatNumber: (value: number | undefined, options?: FormatLocaleOptions) => string;
  formatCurrency: (value: number | undefined, options?: FormatLocaleOptions) => string;
  formatDate: (value: string | Date | null | undefined, options?: FormatLocaleOptions) => string;
  formatDateTime: (
    value: string | Date | null | undefined,
    fallback?: string,
    options?: FormatLocaleOptions,
  ) => string;
};
