import { getDefaultI18n, type I18nApi } from "../i18n/index.js";
import { createButton } from "./createButton.js";
import { createPopupForm } from "./createPopupForm.js";

type ReactNodeLike = any;
type SetStateAction<T> = T | ((previousState: T) => T);
type Dispatch<T> = (value: SetStateAction<T>) => void;

interface ReactPageHelpApi {
  useState<T>(initialState: T | (() => T)): [T, Dispatch<T>];
  useEffect(effect: () => void | (() => void), dependencies?: readonly unknown[]): void;
  useRef: <T>(initialValue: T) => { current: T };
  createElement(
    type: any,
    props?: Record<string, unknown> | null,
    ...children: ReactNodeLike[]
  ): ReactNodeLike;
  Fragment?: any;
}

export interface PageHelpPopupProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  actions?: ReactNodeLike;
  onExportPdf?: () => Promise<void>;
  children: ReactNodeLike;
  i18n?: I18nApi;
}

/**
 * Wide help dialog built on PopupForm + Button, with optional PDF export.
 */
export function createPageHelpPopup(react: ReactPageHelpApi) {
  const Button = createButton(react);
  const PopupForm = createPopupForm(react);
  const Fragment = react.Fragment ?? "div";

  return function PageHelpPopup({
    open,
    title,
    subtitle,
    onClose,
    actions,
    onExportPdf,
    children,
    i18n = getDefaultI18n(),
  }: PageHelpPopupProps) {
    const { t } = i18n;
    const [exporting, setExporting] = react.useState(false);
    const [exportError, setExportError] = react.useState<string | null>(null);

    if (!open) {
      return null;
    }

    async function handleExport() {
      if (!onExportPdf) {
        return;
      }

      setExporting(true);
      setExportError(null);
      try {
        await onExportPdf();
      } catch (error) {
        setExportError(error instanceof Error ? error.message : t("pageHelp.exportFailed"));
      } finally {
        setExporting(false);
      }
    }

    const footerChildren: ReactNodeLike[] = [
      react.createElement(
        Button,
        { type: "submit", variant: "secondary", key: "got-it" },
        t("pageHelp.gotIt"),
      ),
    ];

    if (onExportPdf) {
      footerChildren.push(
        react.createElement(
          Button,
          {
            type: "button",
            key: "export-pdf",
            onClick: handleExport,
            disabled: exporting,
          },
          exporting ? t("pageHelp.exporting") : t("pageHelp.exportPdf"),
        ),
      );
    }

    if (actions) {
      footerChildren.push(actions);
    }

    return react.createElement(
      PopupForm,
      {
        title,
        subtitle,
        onClose,
        closeLabel: t("pageHelp.close"),
        contentClassName: "popup-form--wide",
        onSubmit: (event: { preventDefault: () => void }) => {
          event.preventDefault();
          onClose();
        },
        footer: react.createElement(Fragment, null, ...footerChildren),
      },
      react.createElement(
        "div",
        { className: "page-help-content" },
        exportError ? react.createElement("p", { role: "alert" }, exportError) : null,
        children,
      ),
    );
  };
}
