import { getDefaultI18n, type I18nApi } from "../i18n/index.js";

type ReactNodeLike = any;

interface ReactElementApi {
  createElement(type: any, props?: Record<string, unknown> | null, ...children: ReactNodeLike[]): ReactNodeLike;
}

export interface LoadingStateProps {
  /** Preferred loading label. */
  label?: string;
  /** Alias used by Digital Prize `LoadingSpinner`. */
  message?: string;
  className?: string;
  i18n?: I18nApi;
}

export function createLoadingState(react: ReactElementApi) {
  return function LoadingState({
    label,
    message,
    className = "loading-box",
    i18n = getDefaultI18n(),
  }: LoadingStateProps) {
    return react.createElement(
      "div",
      { className, role: "status", "aria-live": "polite" },
      label ?? message ?? i18n.t("common.loading"),
    );
  };
}
