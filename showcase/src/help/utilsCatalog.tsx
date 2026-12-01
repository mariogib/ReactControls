import React from "react";
import {
  createButton,
  createStatusMessage,
  exportToExcel,
  exportToPdf,
  formatBoolean,
  formatMoney,
  formatStatus,
  getErrorMessage,
  getUniqueSortedValues,
  normalizeAppBasePath,
  resolveApiBaseUrl,
  trimToUndefined,
  truncateText,
} from "@lunarq/frontend-shared";
import { snippetCode, type HelpGroup } from "./types";
import {
  resolveShowcaseCurrency,
  resolveShowcaseFormatLocale,
  useShowcaseI18n,
} from "../i18n";

const Button = createButton(React);
const StatusMessage = createStatusMessage(React);

function FormattingExample() {
  const i18n = useShowcaseI18n();
  const formatLocale = resolveShowcaseFormatLocale(i18n.locale);
  const currency = resolveShowcaseCurrency(i18n.locale);
  return (
    <pre className="showcase-code-block">
      {JSON.stringify(
        {
          locale: i18n.locale,
          formatLocale,
          currency,
          formatCurrency: i18n.formatCurrency(12500.5),
          formatMoney: formatMoney(12500.5, { locale: formatLocale, currency }),
          formatNumber: i18n.formatNumber(12500.5),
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
  const i18n = useShowcaseI18n();
  const value = new Date("2026-07-20T09:30:00");
  return (
    <pre className="showcase-code-block">
      {JSON.stringify(
        {
          locale: i18n.locale,
          formatLocale: resolveShowcaseFormatLocale(i18n.locale),
          formatDate: i18n.formatDate(value),
          formatDateTime: i18n.formatDateTime(value),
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
  const i18n = useShowcaseI18n();
  const { t } = i18n;
  const sampleDate = new Date("2026-07-20T09:30:00");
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
            locale: i18n.locale,
            formatLocale: resolveShowcaseFormatLocale(i18n.locale),
            currency: resolveShowcaseCurrency(i18n.locale),
            export: i18n.t("browse.exportExcel"),
            previous: i18n.t("common.previous"),
            number: i18n.formatNumber(1234.5),
            currencyValue: i18n.formatCurrency(12500.5),
            date: i18n.formatDate(sampleDate),
            dateTime: i18n.formatDateTime(sampleDate),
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
          "Lightweight catalogs (en + en-ZA + en-US + af + zu + fr-FR + fr-CA + es-ES + es-AR) with t(), mergeMessages, and locale-aware formatters. Use the showcase Locale switcher to preview chrome strings.",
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
