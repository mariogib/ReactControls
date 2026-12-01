type ReactNodeLike = any;

interface ReactElementApi {
  createElement(type: any, props?: Record<string, unknown> | null, ...children: ReactNodeLike[]): ReactNodeLike;
}

export interface EmptyStateProps {
  title?: string;
  /** Digital Prize body copy. */
  message?: string;
  /** Control body copy (framed panel when used with `title`). */
  detail?: string;
  icon?: ReactNodeLike;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  as?: "div" | "section";
  /** Control panel framing. Defaults to true when `detail` is used. */
  framed?: boolean;
}

export function createEmptyState(react: ReactElementApi) {
  return function EmptyState(props: EmptyStateProps) {
    const {
      title,
      message,
      detail,
      icon,
      actionLabel,
      onAction,
      className = "",
      as = "section",
      framed,
    } = props;

    // Compact single-line empty (Control / shared).
    if (title == null && message != null) {
      return react.createElement(
        as === "section" ? "div" : as,
        { className: ["empty", className].filter(Boolean).join(" ") },
        message,
      );
    }

    const body = message ?? detail;
    const useControlPanel =
      title != null
      && detail != null
      && message == null
      && icon == null
      && actionLabel == null;

    if (useControlPanel) {
      const useFrame = framed ?? true;
      const baseClassName = useFrame ? "panel empty-panel" : "empty-panel";
      return react.createElement(
        as,
        { className: className ? `${baseClassName} ${className}` : baseClassName },
        react.createElement("h3", null, title),
        react.createElement("p", null, detail),
      );
    }

    // Digital Prize product empty state.
    return react.createElement(
      "div",
      { className: className ? `empty-state ${className}` : "empty-state" },
      icon ? react.createElement("div", { className: "empty-icon" }, icon) : null,
      title ? react.createElement("h3", null, title) : null,
      body ? react.createElement("p", null, body) : null,
      actionLabel && onAction
        ? react.createElement(
            "button",
            { type: "button", className: "primary-btn", onClick: onAction },
            actionLabel,
          )
        : null,
    );
  };
}
