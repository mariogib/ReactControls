import React from "react";
import {
  createBreadcrumb,
  createButton,
  createCard,
  createDateRangeFilters,
  createFormFields,
  createPageHero,
  createPanelSection,
  createReportLayout,
  createSplitDateTimeField,
  createStatusMessage,
  createTextLink,
  exportToExcel,
  exportToPdf,
  parseRangePreset,
  type RangePreset,
} from "@lunarq/frontend-shared";
import { factoryCode, snippetCode, type HelpGroup } from "./types";
import { useShowcaseI18n } from "../i18n";

const Button = createButton(React);
const Breadcrumb = createBreadcrumb(React);
const TextLink = createTextLink(React);
const Card = createCard(React);
const PageHero = createPageHero(React);
const PanelSection = createPanelSection(React);
const StatusMessage = createStatusMessage(React);
const { DateTimeControl } = createFormFields(React);
const DateRangeFilters = createDateRangeFilters(React);
const SplitDateTimeField = createSplitDateTimeField(React);
const ReportLayout = createReportLayout(React, {
  exportToExcel: async (args) => {
    await exportToExcel({
      filename: args.filename.endsWith(".xlsx") ? args.filename : `${args.filename}.xlsx`,
      title: args.title,
      timestamp: args.timestamp,
      columns: args.columns.map((column) => ({
        header: column.header,
        key: column.key,
        format: column.format,
      })),
      data: args.data,
    });
  },
  exportToPDF: async (args) => {
    await exportToPdf({
      filename: args.filename.endsWith(".pdf") ? args.filename : `${args.filename}.pdf`,
      title: args.title,
      timestamp: args.timestamp,
      columns: args.columns.map((column) => ({
        header: column.header,
        key: column.key,
        format: column.format,
      })),
      data: args.data,
    });
  },
});

function CardExample() {
  const { t } = useShowcaseI18n();
  return (
    <Card className="showcase-demo-card">
      <h3 style={{ marginTop: 0 }}>{t("helpex.layout.cardTitle")}</h3>
      <p className="showcase-copy">{t("helpex.layout.cardCopy")}</p>
      <Button variant="secondary">{t("helpex.layout.open")}</Button>
    </Card>
  );
}

function PageHeroExample() {
  const { t } = useShowcaseI18n();
  return (
    <PageHero
      eyebrow={t("helpex.layout.heroEyebrow")}
      title={t("helpex.layout.heroTitle")}
      description={t("helpex.layout.heroDescription")}
      actions={<Button>{t("overview.primaryAction")}</Button>}
    />
  );
}

function BreadcrumbExample() {
  const { t } = useShowcaseI18n();
  return (
    <Breadcrumb
      items={[
        { label: t("helpex.layout.crumbProjects"), href: "#projects" },
        { label: "MCP Track Tokens", href: "#project" },
        { label: t("helpex.layout.crumbCost") },
      ]}
    />
  );
}

function TextLinkExample() {
  const { t } = useShowcaseI18n();
  return (
    <div className="showcase-stack" style={{ padding: 0, gap: "0.75rem" }}>
      <p className="showcase-copy" style={{ margin: 0 }}>
        {t("helpex.layout.linkAccent")}{" "}
        <TextLink href="#accent">{t("helpex.layout.linkOpenProject")}</TextLink>
      </p>
      <p className="showcase-copy" style={{ margin: 0 }}>
        {t("helpex.layout.linkMuted")}{" "}
        <TextLink href="#muted" variant="muted">
          {t("helpex.layout.linkBack")}
        </TextLink>
      </p>
      <p className="showcase-copy" style={{ margin: 0 }}>
        {t("helpex.layout.linkSubtle")}{" "}
        <TextLink href="#subtle" variant="subtle" underline="always">
          {t("helpex.layout.linkEdit")}
        </TextLink>
      </p>
      <p className="showcase-copy" style={{ margin: 0 }}>
        {t("helpex.layout.linkExternal")}{" "}
        <TextLink href="https://example.com" external>
          {t("helpex.layout.linkDocs")}
        </TextLink>
      </p>
    </div>
  );
}

function PanelSectionExample() {
  const { t } = useShowcaseI18n();
  return (
    <PanelSection
      eyebrow={t("helpex.layout.panelEyebrow")}
      title={t("helpex.layout.panelTitle")}
      meta={t("helpex.layout.panelMeta")}
      compact
    >
      <p className="showcase-copy" style={{ padding: "0 1.25rem 1.25rem" }}>
        {t("helpex.layout.panelCopy")}
      </p>
    </PanelSection>
  );
}

function DateTimeControlExample() {
  const { t } = useShowcaseI18n();
  const [dateValue, setDateValue] = React.useState("2026-07-20");
  const [dateTimeValue, setDateTimeValue] = React.useState("2026-07-20T09:30");
  const [withSeconds, setWithSeconds] = React.useState("2026-07-20T09:30:15");

  return (
    <div className="showcase-stack" style={{ padding: 0 }}>
      <DateTimeControl
        htmlFor="help-dtc-date"
        label={t("helpex.layout.dateMode")}
        mode="date"
        value={dateValue}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => setDateValue(event.target.value)}
      />
      <DateTimeControl
        htmlFor="help-dtc-datetime"
        label={t("helpex.layout.datetimeMode")}
        mode="datetime"
        value={dateTimeValue}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => setDateTimeValue(event.target.value)}
      />
      <DateTimeControl
        htmlFor="help-dtc-seconds"
        label={t("helpex.layout.datetimeSeconds")}
        mode="datetime-seconds"
        value={withSeconds}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => setWithSeconds(event.target.value)}
      />
    </div>
  );
}

function DateRangeFiltersExample() {
  const [preset, setPreset] = React.useState<RangePreset>(parseRangePreset("30d"));
  const [fromDate, setFromDate] = React.useState("2026-06-29");
  const [toDate, setToDate] = React.useState("2026-07-29");
  const [year, setYear] = React.useState(2026);
  const [month, setMonth] = React.useState(7);

  return (
    <DateRangeFilters
      preset={preset}
      fromDate={fromDate}
      toDate={toDate}
      onPresetChange={setPreset}
      onFromDateChange={setFromDate}
      onToDateChange={setToDate}
      year={year}
      month={month}
      onYearMonthChange={(nextYear, nextMonth) => {
        setYear(nextYear);
        setMonth(nextMonth);
      }}
      monthsWithData={[
        { year: 2026, month: 5, entryCount: 12 },
        { year: 2026, month: 6, entryCount: 28 },
        { year: 2026, month: 7, entryCount: 9 },
      ]}
      onMonthSelect={(nextYear, nextMonth) => {
        setYear(nextYear);
        setMonth(nextMonth);
        setPreset("month");
      }}
    />
  );
}

function SplitDateTimeFieldExample() {
  const { t } = useShowcaseI18n();
  const [value, setValue] = React.useState("2026-07-29T09:30:00");
  return (
    <SplitDateTimeField
      id="help-split-dt"
      label={t("helpex.layout.sessionStart")}
      value={value}
      onChange={setValue}
      required
    />
  );
}

function ReportLayoutExample() {
  const { t } = useShowcaseI18n();
  const rows = [
    { campaign: "Summer Launch", budget: 12500, status: "active" },
    { campaign: "Loyalty Push", budget: 8200, status: "scheduled" },
  ];

  return (
    <ReportLayout
      title={t("helpex.layout.reportTitle")}
      description={t("helpex.layout.reportDescription")}
      filename="campaign-spend"
      data={rows}
      columns={[
        { header: t("helpex.table.campaign"), key: "campaign" },
        { header: t("section.popup.budget"), key: "budget" },
        { header: t("browse.col.status"), key: "status" },
      ]}
    >
      <StatusMessage
        tone="info"
        title={t("helpex.layout.reportSampleTitle")}
        detail={t("helpex.layout.reportSampleDetail")}
      />
      <table className="browse-table">
        <thead>
          <tr>
            <th>{t("helpex.table.campaign")}</th>
            <th>{t("section.popup.budget")}</th>
            <th>{t("browse.col.status")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.campaign}>
              <td>{row.campaign}</td>
              <td>{row.budget}</td>
              <td>{row.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ReportLayout>
  );
}

export const LAYOUT_HELP_GROUPS: HelpGroup[] = [
  {
    id: "layout",
    eyebrow: "Layout",
    title: "Page Chrome",
    items: [
      {
        id: "card",
        title: "Card",
        description: "Clickable or static content card used as a lightweight container.",
        code: factoryCode(
          "createCard",
          "Card",
          `export function Example() {
  return (
    <Card>
      <h3>Shared Card</h3>
      <p>Use Card for demos and tiles.</p>
    </Card>
  );
}`,
        ),
        Example: CardExample,
      },
      {
        id: "pageHero",
        title: "PageHero",
        description: "Page header with eyebrow, title, description, and optional actions.",
        code: factoryCode(
          "createPageHero",
          "PageHero",
          `export function Example() {
  return (
    <PageHero
      eyebrow="Layout"
      title="Page hero"
      description="Standard page intro."
    />
  );
}`,
        ),
        Example: PageHeroExample,
      },
      {
        id: "breadcrumb",
        title: "Breadcrumb",
        description:
          "Theme-aware navigation trail for nested pages. Bind with React Router Link for SPA routes.",
        code: [
          'import React from "react";',
          'import { Link } from "react-router-dom";',
          'import { createBreadcrumb } from "@lunarq/frontend-shared";',
          "",
          "const Breadcrumb = createBreadcrumb(React, Link);",
          "",
          `export function Example() {
  return (
    <Breadcrumb
      items={[
        { label: "Projects", to: "/projects" },
        { label: "MCP Track Tokens", to: "/projects/1" },
        { label: "Cost by model" },
      ]}
    />
  );
}`,
        ].join("\n"),
        Example: BreadcrumbExample,
      },
      {
        id: "textLink",
        title: "TextLink",
        description:
          "Theme-aware text link for in-page navigation. Supports accent/muted/subtle variants and React Router binding.",
        code: [
          'import React from "react";',
          'import { Link } from "react-router-dom";',
          'import { createTextLink } from "@lunarq/frontend-shared";',
          "",
          "const TextLink = createTextLink(React, Link);",
          "",
          `export function Example() {
  return (
    <>
      <TextLink to="/projects">Projects</TextLink>
      <TextLink href="https://example.com" external variant="muted">
        Docs
      </TextLink>
    </>
  );
}`,
        ].join("\n"),
        Example: TextLinkExample,
      },
      {
        id: "panelSection",
        title: "PanelSection",
        description: "Section panel with optional eyebrow, title, meta, and actions.",
        code: factoryCode(
          "createPanelSection",
          "PanelSection",
          `export function Example() {
  return (
    <PanelSection eyebrow="Section" title="Panel section" meta="Shared chrome" compact>
      <p>Related controls go here.</p>
    </PanelSection>
  );
}`,
        ),
        Example: PanelSectionExample,
      },
    ],
  },
  {
    id: "advancedForms",
    eyebrow: "Forms",
    title: "Date & range controls",
    items: [
      {
        id: "dateTimeControl",
        title: "DateTimeControl",
        description: "Mode-driven date / datetime / datetime-seconds control from createFormFields.",
        code: snippetCode(
          'import { createFormFields } from "@lunarq/frontend-shared";',
          "const { DateTimeControl } = createFormFields(React);",
          `export function Example() {
  const [value, setValue] = React.useState("2026-07-20T09:30");
  return (
    <DateTimeControl
      htmlFor="launchAt"
      label="Launch at"
      mode="datetime"
      value={value}
      onChange={(event) => setValue(event.target.value)}
    />
  );
}`,
        ),
        Example: DateTimeControlExample,
      },
      {
        id: "dateRangeFilters",
        title: "DateRangeFilters",
        description:
          "Preset / custom / choose-month range toolbar used on analysis and timesheet pages.",
        code: snippetCode(
          'import { createDateRangeFilters, parseRangePreset } from "@lunarq/frontend-shared";',
          "const DateRangeFilters = createDateRangeFilters(React);",
          `export function Example() {
  const [preset, setPreset] = React.useState(parseRangePreset("30d"));
  const [fromDate, setFromDate] = React.useState("2026-06-29");
  const [toDate, setToDate] = React.useState("2026-07-29");
  return (
    <DateRangeFilters
      preset={preset}
      fromDate={fromDate}
      toDate={toDate}
      onPresetChange={setPreset}
      onFromDateChange={setFromDate}
      onToDateChange={setToDate}
    />
  );
}`,
        ),
        Example: DateRangeFiltersExample,
      },
      {
        id: "splitDateTimeField",
        title: "SplitDateTimeField",
        description:
          "Separate native date + time inputs bound as a local YYYY-MM-DDTHH:mm:ss value.",
        code: snippetCode(
          'import { createSplitDateTimeField } from "@lunarq/frontend-shared";',
          "const SplitDateTimeField = createSplitDateTimeField(React);",
          `export function Example() {
  const [value, setValue] = React.useState("2026-07-29T09:30:00");
  return (
    <SplitDateTimeField
      label="Session start"
      value={value}
      onChange={setValue}
    />
  );
}`,
        ),
        Example: SplitDateTimeFieldExample,
      },
    ],
  },
  {
    id: "pages",
    eyebrow: "Pages",
    title: "Composite Page Shells",
    items: [
      {
        id: "reportLayout",
        title: "ReportLayout",
        description: "Report page chrome with filters slot and Excel/PDF export actions.",
        code: snippetCode(
          'import { createReportLayout, exportToExcel, exportToPdf } from "@lunarq/frontend-shared";',
          `const ReportLayout = createReportLayout(React, {
  exportToExcel: async (args) => { /* map to exportToExcel */ },
  exportToPDF: async (args) => { /* map to exportToPdf */ },
});`,
          `export function Example() {
  const data = [{ campaign: "Summer Launch", budget: 12500 }];
  return (
    <ReportLayout
      title="Campaign spend"
      filename="campaign-spend"
      data={data}
      columns={[
        { header: "Campaign", key: "campaign" },
        { header: "Budget", key: "budget" },
      ]}
    >
      <p>Report body</p>
    </ReportLayout>
  );
}`,
        ),
        Example: ReportLayoutExample,
      },
    ],
  },
];
