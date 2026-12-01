import type { MessageCatalog, MessageParams, TranslateFn } from "./types.js";

const TOKEN = /\{(\w+)\}/g;

export function mergeMessages(
  base: MessageCatalog,
  overrides?: MessageCatalog | null,
): MessageCatalog {
  if (!overrides) {
    return { ...base };
  }
  return { ...base, ...overrides };
}

export function interpolate(template: string, params?: MessageParams): string {
  if (!params) {
    return template;
  }
  return template.replace(TOKEN, (_, name: string) => {
    const value = params[name];
    if (value == null) {
      return "";
    }
    return String(value);
  });
}

/**
 * Create a translator. Missing keys fall back to the key itself so typos
 * surface in the UI during development rather than throwing.
 */
export function createTranslator(messages: MessageCatalog): TranslateFn {
  return function t(key: string, params?: MessageParams): string {
    const template = messages[key] ?? key;
    return interpolate(template, params);
  };
}
