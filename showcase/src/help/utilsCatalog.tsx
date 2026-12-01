import React from "react";
import {
  createButton,
  createI18n,
  createStatusMessage,
  exportToExcel,
  exportToPdf,
  formatBoolean,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
  formatStatus,
  getErrorMessage,
  getUniqueSortedValues,
  normalizeAppBasePath,
  resolveApiBaseUrl,
  trimToUndefined,
  truncateText,
} from "@lunarq/frontend-shared";
import { snippetCode, type HelpGroup } from "./types";
import { useShowcaseI18n } from "../i18n";

const Button = createButton(React);
const StatusMessage = createStatusMessage(React);

function FormattingExample() {
  return (
    <pre className="showcase-code-block">
      {JSON.stringify(
        {
          formatCurrency: formatCurrency(12500.5),
          formatMoney: formatMoney(12500.5),
          formatNumber: formatNumber(12500.5),
          formatBoolean: formatBoolean(true),
          formatStatus: formatStatus("active"),
          truncateText: truncateText("A very long campaign title for the tile", 24),
        },
        null,
        2,
      )}
    </pre>
  );
}

function DateTimeUtilsExample() {
  const value = new Date("2026-07-20T09:30:00");
  return (
    <pre className="showcase-code-block">
      {JSON.stringify(
        {
          formatDate: formatDate(value),
          formatDateTime: formatDateTime(value),
        },
        null,
        2,
      )}
    </pre>
  );
}

function ExportUtilsExample() {
  const { t } = useShowcaseI18n();
  const rows = [
    { campaign: "Summer Launch", budget: 12500 },
    { campaign: "Loyalty Push", budget: 8200 },
  ];
  const columns = [
    { header: t("helpex.table.campaign"), key: "campaign" },
    { header: t("section.popup.budget"), key: "budget" },
  ];
  const [message, setMessage] = React.useState<string | null>(null);

  return (
    <div className="showcase-stack" style={{ padding: 0 }}>
      <div className="showcase-action-row">
        <Button
          onClick={async () => {
            await exportToExcel({
              filename: "help-export.xlsx",
              title: "Help Export",
              timestamp: new Date().toISOString(),
              columns,
              data: rows,
            });
            setMessage(t("helpex.utils.excelStarted"));
          }}
        >
          {t("helpex.utils.exportExcel")}
        </Button>
        <Button
          variant="secondary"
          onClick={async () => {
            await exportToPdf({
              filename: "help-export.pdf",
              title: "Help Export",
              timestamp: new Date().toISOString(),
              columns,
              data: rows,
            });
            setMessage(t("helpex.utils.pdfStarted"));
          }}
        >
          {t("helpex.utils.exportPdf")}
        </Button>
      </div>
      {message ? <StatusMessage tone="success" title={t("helpex.utils.exportTitle")} detail={message} /> : null}
    </div>
  );
}

function RuntimeUrlsExample() {
  return (
    <pre className="showcase-code-block">
      {JSON.stringify(
        {
          normalizeAppBasePath: normalizeAppBasePath("/admin/"),
          resolveApiBaseUrl: resolveApiBaseUrl(
            { hostname: "localhost", port: "4190", protocol: "http:" },
            "/admin",
            "http://localhost:5080",
          ),
          trimToUndefined: trimToUndefined("  "),
          getUniqueSortedValues: getUniqueSortedValues(
            [{ status: "active" }, { status: "draft" }, { status: "active" }],
            (item) => item.status,
          ),
          getErrorMessage: getErrorMessage(new Error("Boom"), "Fallback"),
        },
        null,
        2,
      )}
    </pre>
  );
}

function I18nExample() {
  const { t } = useShowcaseI18n();
  const en = createI18n("en");
  const af = createI18n("af");
  return (
    <div className="showcase-stack" style={{ padding: 0 }}>
      <StatusMessage
        tone="info"
        title="createI18n"
        detail={t("helpex.utils.i18nDetail")}
      />
      <pre className="showcase-code-block">
        {JSON.stringify(
          {
            en: {
              export: en.t("browse.exportExcel"),
              previous: en.t("common.previous"),
              number: en.formatNumber(1234.5),
            },
            af: {
              export: af.t("browse.exportExcel"),
              previous: af.t("common.previous"),
              number: af.formatNumber(1234.5),
            },
          },
          null,
          2,
        )}
      </pre>
    </div>
  );
}

export const UTILS_HELP_GROUPS: HelpGroup[] = [
  {
    id: "i18n",
    eyebrow: "Utils",
    title: "Internationalization",
    items: [
      {
        id: "createI18n",
        title: "createI18n & message catalogs",
        description:
          "Lightweight catalogs (en + af + zu) with t(), mergeMessages, and locale-aware formatters. Use the showcase Locale switcher to preview chrome strings.",
        code: snippetCode(
          'import { createI18n, setDefaultI18n } from "@lunarq/frontend-shared";',
          "",
          `const i18n = createI18n("af");
setDefaultI18n(i18n);
i18n.t("browse.exportExcel");
i18n.formatCurrency(12500.5);`,
        ),
        Example: I18nExample,
      },
    ],
  },
  {
    id: "formatting",
    eyebrow: "Utils",
    title: "Formatting",
    items: [
      {
        id: "formattingHelpers",
        title: "Formatting helpers",
        description: "formatCurrency, formatMoney, formatNumber, formatBoolean, formatStatus, truncateText.",
        code: snippetCode(
          'import { formatCurrency, formatMoney, formatStatus } from "@lunarq/frontend-shared";',
          "",
          `formatCurrency(12500.5);
formatMoney(12500.5);
formatStatus("active");`,
        ),
        Example: FormattingExample,
      },
      {
        id: "dateTimeHelpers",
        title: "Date/time helpers",
        description: "formatDate, formatDateTime, and related date parsing/formatting helpers.",
        code: snippetCode(
          'import { formatDate, formatDateTime } from "@lunarq/frontend-shared";',
          "",
          `formatDate(new Date());
formatDateTime(new Date());`,
        ),
        Example: DateTimeUtilsExample,
      },
    ],
  },
  {
    id: "export",
    eyebrow: "Utils",
    title: "Export",
    items: [
      {
        id: "excelPdfExport",
        title: "Excel & PDF export",
        description: "exportToExcel and exportToPdf build downloadable table documents.",
        code: snippetCode(
          'import { exportToExcel, exportToPdf } from "@lunarq/frontend-shared";',
          "",
          `await exportToExcel({
  filename: "report.xlsx",
  title: "Report",
  timestamp: new Date().toISOString(),
  columns: [{ header: "Name", key: "name" }],
  data: [{ name: "Alpha" }],
});`,
        ),
        Example: ExportUtilsExample,
      },
    ],
  },
  {
    id: "runtime",
    eyebrow: "Utils",
    title: "Runtime & Collections",
    items: [
      {
        id: "runtimeHelpers",
        title: "Runtime URL & misc helpers",
        description: "normalizeAppBasePath, resolveApiBaseUrl, trimToUndefined, getUniqueSortedValues, getErrorMessage.",
        code: snippetCode(
          'import { normalizeAppBasePath, resolveApiBaseUrl, getErrorMessage } from "@lunarq/frontend-shared";',
          "",
          `normalizeAppBasePath("/admin/");
resolveApiBaseUrl(
  { hostname: "localhost", port: "4190", protocol: "http:" },
  "/admin",
  "http://localhost:5080",
);
getErrorMessage(error, "Fallback");`,
        ),
        Example: RuntimeUrlsExample,
      },
    ],
  },
];
