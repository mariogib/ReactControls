type ReactNodeLike = any;

interface ReactElementApi {
  createElement(type: any, props?: Record<string, unknown> | null, ...children: ReactNodeLike[]): ReactNodeLike;
}

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** When set, renders the back control. Apps wire this to router navigation. */
  onBack?: () => void;
  backLabel?: string;
  actions?: ReactNodeLike;
  className?: string;
}

export function createPageHeader(react: ReactElementApi) {
  return function PageHeader({
    title,
    subtitle,
    onBack,
    backLabel = "← Back",
    actions,
    className = "",
  }: PageHeaderProps) {
    return react.createElement(
      "div",
      { className: ["page-header", className].filter(Boolean).join(" ") },
      react.createElement(
        "div",
        null,
        onBack
          ? react.createElement(
              "button",
              { type: "button", className: "back-btn", onClick: onBack },
              backLabel,
            )
          : null,
        react.createElement("h1", null, title),
        subtitle ? react.createElement("p", { className: "page-subtitle" }, subtitle) : null,
      ),
      actions ? react.createElement("div", { className: "page-actions" }, actions) : null,
    );
  };
}
