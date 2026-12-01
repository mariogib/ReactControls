import React from "react";
import {
  createI18n,
  getDefaultI18n,
  type I18nApi,
  type MessageCatalog,
} from "@lunarq/frontend-shared";
import { showcaseAf } from "./af";
import { showcaseEn } from "./en";
import { showcaseZu } from "./zu";

export { showcaseAf, showcaseEn, showcaseZu };

export const SHOWCASE_LOCALE_IDS = ["en", "af", "zu"] as const;
export type ShowcaseLocaleId = (typeof SHOWCASE_LOCALE_IDS)[number];

const SHOWCASE_OVERRIDES: Record<string, MessageCatalog> = {
  en: showcaseEn,
  "en-ZA": showcaseEn,
  "en-US": showcaseEn,
  af: showcaseAf,
  "af-ZA": showcaseAf,
  zu: showcaseZu,
  "zu-ZA": showcaseZu,
};

export function resolveShowcaseOverrides(locale: string): MessageCatalog {
  const normalized = locale.trim();
  if (SHOWCASE_OVERRIDES[normalized]) {
    return SHOWCASE_OVERRIDES[normalized]!;
  }
  const language = normalized.split("-")[0] ?? "en";
  return SHOWCASE_OVERRIDES[language] ?? showcaseEn;
}

function readBrowserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") {
    return ["en"];
  }
  if (navigator.languages?.length) {
    return navigator.languages;
  }
  return navigator.language ? [navigator.language] : ["en"];
}

/**
 * Pick a supported UI locale from the browser language list
 * (`navigator.languages` / `navigator.language`).
 */
export function resolveBrowserLocale(
  languages: readonly string[] = readBrowserLanguages(),
  supported: readonly string[] = SHOWCASE_LOCALE_IDS,
  fallback: ShowcaseLocaleId = "en",
): ShowcaseLocaleId {
  for (const tag of languages) {
    const normalized = tag.trim().toLowerCase();
    if (!normalized) {
      continue;
    }
    const exact = supported.find((id) => id.toLowerCase() === normalized);
    if (exact) {
      return exact as ShowcaseLocaleId;
    }
    const language = normalized.split("-")[0] ?? "";
    const languageMatch = supported.find((id) => id.toLowerCase() === language);
    if (languageMatch) {
      return languageMatch as ShowcaseLocaleId;
    }
  }
  return fallback;
}

/** Prefer a full BCP 47 tag from the browser that matches the UI language. */
export function resolveBrowserFormatLocale(uiLocale: string): string | undefined {
  const language = uiLocale.split("-")[0]?.toLowerCase() ?? "";
  if (!language) {
    return undefined;
  }
  return readBrowserLanguages().find((tag) => {
    const normalized = tag.trim().toLowerCase();
    return normalized === language || normalized.startsWith(`${language}-`);
  });
}

/** Package chrome + showcase app copy for the selected locale. */
export function createShowcaseI18n(locale: string): I18nApi {
  return createI18n(locale, {
    overrides: resolveShowcaseOverrides(locale),
    formatLocale: resolveBrowserFormatLocale(locale),
  });
}

const ShowcaseI18nContext = React.createContext<I18nApi | null>(null);

export function ShowcaseI18nProvider({
  i18n,
  children,
}: {
  i18n: I18nApi;
  children: React.ReactNode;
}) {
  return React.createElement(ShowcaseI18nContext.Provider, { value: i18n }, children);
}

export function useShowcaseI18n(): I18nApi {
  return React.useContext(ShowcaseI18nContext) ?? getDefaultI18n();
}
