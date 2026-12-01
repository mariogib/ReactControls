import { getDefaultI18n, type I18nApi } from "../i18n/index.js";

type ReactNodeLike = any;

interface ReactElementApi {
  createElement(type: any, props?: Record<string, unknown> | null, ...children: ReactNodeLike[]): ReactNodeLike;
}

export interface ContentLoaderProps {
  loading: boolean;
  children: ReactNodeLike;
  message?: string;
  i18n?: I18nApi;
}

/**
 * Overlay loader that replaces children while `loading` is true.
 */
export function createContentLoader(react: ReactElementApi) {
  return function ContentLoader({
    loading,
    children,
    message,
    i18n = getDefaultI18n(),
  }: ContentLoaderProps) {
    if (!loading) {
      return children;
    }

    return react.createElement(
      "div",
      { className: "content-loader-wrapper" },
      react.createElement(
        "div",
        { className: "content-loader-overlay", role: "status", "aria-live": "polite" },
        react.createElement(
          "div",
          { className: "content-loader-spinner", "aria-hidden": true },
          react.createElement("div", { className: "spinner-ring" }),
          react.createElement("div", { className: "spinner-ring" }),
          react.createElement("div", { className: "spinner-ring" }),
        ),
        react.createElement(
          "p",
          { className: "content-loader-message" },
          message ?? i18n.t("common.loading"),
        ),
      ),
    );
  };
}
