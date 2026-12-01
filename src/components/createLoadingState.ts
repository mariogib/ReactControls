import { getDefaultI18n, type I18nApi } from "../i18n/index.js";

type ReactNodeLike = any;

interface ReactElementApi {
  createElement(type: any, props?: Record<string, unknown> | null, ...children: ReactNodeLike[]): ReactNodeLike;
}

export interface LoadingStateProps {
  label?: string;
  i18n?: I18nApi;
}

export function createLoadingState(react: ReactElementApi) {
  return function LoadingState({ label, i18n = getDefaultI18n() }: LoadingStateProps) {
    return react.createElement(
      "div",
      { className: "loading-box", role: "status", "aria-live": "polite" },
      label ?? i18n.t("common.loading"),
    );
  };
}
