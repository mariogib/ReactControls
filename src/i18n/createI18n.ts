import { formatMoney, formatNumber as formatNumberUtil } from "../utils/formatting.js";
import {
  formatDate as formatDateUtil,
  formatDateTime as formatDateTimeUtil,
} from "../utils/dateTime.js";
import { createTranslator, mergeMessages } from "./createTranslator.js";
import { afMessages } from "./messages/af.js";
import { enMessages } from "./messages/en.js";
import { esMessages } from "./messages/es.js";
import { esEsMessages } from "./messages/es-ES.js";
import { frMessages } from "./messages/fr.js";
import { frFrMessages } from "./messages/fr-FR.js";
import { zuMessages } from "./messages/zu.js";
import type { FormatLocaleOptions, I18nApi, MessageCatalog } from "./types.js";

export const DEFAULT_LOCALE = "en";
export const DEFAULT_FORMAT_LOCALE = "en-ZA";
export const DEFAULT_CURRENCY = "ZAR";

const BUILTIN_CATALOGS: Record<string, MessageCatalog> = {
  en: enMessages,
  "en-ZA": enMessages,
  "en-US": enMessages,
  af: afMessages,
  "af-ZA": afMessages,
  zu: zuMessages,
  "zu-ZA": zuMessages,
  fr: frFrMessages,
  "fr-CA": frMessages,
  "fr-FR": frFrMessages,
  es: esEsMessages,
  "es-AR": esMessages,
  "es-ES": esEsMessages,
  "es-MX": esMessages,
};

export function resolveMessageCatalog(locale: string): MessageCatalog {
  const normalized = locale.trim();
  if (BUILTIN_CATALOGS[normalized]) {
    return BUILTIN_CATALOGS[normalized]!;
  }
  const language = normalized.split("-")[0] ?? DEFAULT_LOCALE;
  return BUILTIN_CATALOGS[language] ?? enMessages;
}

export type CreateI18nOptions = {
  /** Partial overrides merged on top of the builtin catalog for `locale`. */
  overrides?: MessageCatalog | null;
  /** BCP 47 tag used for Intl formatters. Defaults to `locale` or en-ZA for English. */
  formatLocale?: string;
  /** ISO 4217 currency code for currency formatters. Defaults to ZAR. */
  currency?: string;
};

function resolveFormatLocale(locale: string, formatLocale?: string): string {
  if (formatLocale) {
    return formatLocale;
  }
  const normalized = locale.trim();
  // Regional English tags keep their own Intl locale (en-US, en-ZA, …).
  if (/^en-[A-Za-z0-9]+$/.test(normalized)) {
    return normalized;
  }
  if (normalized === "en" || normalized.startsWith("en-")) {
    return DEFAULT_FORMAT_LOCALE;
  }
  return locale;
}

/**
 * Build a locale + translator + formatter bundle for factories and screens.
 * English remains the source catalog; unknown locales fall back to English messages.
 */
export function createI18n(
  locale: string = DEFAULT_LOCALE,
  options: CreateI18nOptions = {},
): I18nApi {
  const { overrides = null, currency = DEFAULT_CURRENCY } = options;
  const formatLocale = resolveFormatLocale(locale, options.formatLocale);
  const messages = mergeMessages(resolveMessageCatalog(locale), overrides);
  const t = createTranslator(messages);

  return {
    locale,
    messages,
    t,
    formatNumber(value, formatOptions) {
      return formatNumberUtil(value, {
        locale: formatOptions?.locale ?? formatLocale,
      });
    },
    formatCurrency(value, formatOptions) {
      return formatMoney(value, {
        locale: formatOptions?.locale ?? formatLocale,
        currency: formatOptions?.currency ?? currency,
      });
    },
    formatDate(value, formatOptions) {
      return formatDateUtil(value, {
        locale: formatOptions?.locale ?? formatLocale,
      });
    },
    formatDateTime(value, fallback = "", formatOptions?: FormatLocaleOptions) {
      return formatDateTimeUtil(value, fallback, {
        locale: formatOptions?.locale ?? formatLocale,
      });
    },
  };
}

let defaultI18n: I18nApi | null = null;

/** Shared English/en-ZA defaults used when callers omit an `i18n` prop. */
export function getDefaultI18n(): I18nApi {
  if (!defaultI18n) {
    defaultI18n = createI18n(DEFAULT_LOCALE);
  }
  return defaultI18n;
}

/** Test helper / locale switcher: replace the process-wide default. */
export function setDefaultI18n(next: I18nApi | null): void {
  defaultI18n = next;
}

/** Builtin catalogs for apps that want to merge or inspect messages. */
export const builtinMessageCatalogs = {
  en: enMessages,
  "en-ZA": enMessages,
  "en-US": enMessages,
  af: afMessages,
  zu: zuMessages,
  fr: frFrMessages,
  "fr-CA": frMessages,
  "fr-FR": frFrMessages,
  es: esEsMessages,
  "es-AR": esMessages,
  "es-ES": esEsMessages,
} as const;
