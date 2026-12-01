import React from "react";
import { BrowserRouter, NavLink, Navigate, Route, Routes } from "react-router-dom";
import HelpPage from "./HelpPage";
import {
  createAdminShell,
  createButton,
  createCard,
  createBrowseListControls,
  createDataTable,
  createEmptyState,
  createFluentNavIcons,
  createFormFields,
  createModalDialog,
  createPopupForm,
  createPageHero,
  createPanelSection,
  createSessionInfo,
  createStatsGrid,
  createStatusBadge,
  createStatusMessage,
  createThemeButton,
  createUseAdminUser,
  setDefaultI18n,
  sortBrowseRows,
  type AdminNavItem,
  type DataTableSortState,
  type TranslateFn,
} from "@lunarq/frontend-shared";
import "@lunarq/frontend-shared/admin/index.css";
import {
  createShowcaseI18n,
  getShowcaseCurrencySymbol,
  resolveBrowserLocale,
  resolveShowcaseCurrency,
  resolveShowcaseFormatLocale,
  ShowcaseI18nProvider,
  useShowcaseI18n,
} from "./i18n";
import "./showcase.css";

const fluentIcons = createFluentNavIcons(React);
type InputChangeEvent = React.ChangeEvent<HTMLInputElement>;
type SelectChangeEvent = React.ChangeEvent<HTMLSelectElement>;
type TextAreaChangeEvent = React.ChangeEvent<HTMLTextAreaElement>;
type ConfigKey =
  | "button"
  | "statusBadge"
  | "statusMessage"
  | "statsGrid"
  | "browseDefault"
  | "browseFilters"
  | "browseCalendar"
  | "textField"
  | "selectField"
  | "textAreaField"
  | "numberField"
  | "currencyField"
  | "dateField"
  | "timeField"
  | "dateTimeField"
  | "checkboxField"
  | "dataTable"
  | "emptyState"
  | "modalDialog"
  | "popupForm";
type FieldVariant = "form-group" | "field";
type PopupDemoRow = {
  id: string;
  name: string;
  owner: string;
  budget: string;
  active: boolean;
};

const AdminShell = createAdminShell(React, NavLink);
const Button = createButton(React);
const Card = createCard(React);
const BrowseListControls = createBrowseListControls(React);
const DataTable = createDataTable(React);
const EmptyState = createEmptyState(React);
const ModalDialog = createModalDialog(React);
const PopupForm = createPopupForm(React);
const PageHero = createPageHero(React);
const PanelSection = createPanelSection(React);
const SessionInfo = createSessionInfo(React);
const StatsGrid = createStatsGrid(React);
const StatusBadge = createStatusBadge(React);
const StatusMessage = createStatusMessage(React);
const ThemeButton = createThemeButton(React, {
  defaultThemeId: "lunarq",
  storageKey: "showcase-theme-id",
});
const useAdminUser = createUseAdminUser(React);
const { TextField, SelectField: ShowcaseSelectField, TextAreaField, NumberField, DateField, TimeField, DateTimeField, CurrencyField, CheckboxField } = createFormFields(React);

function FloatingPanel({
  title,
  subtitle,
  children,
  codePreview,
  footer,
  onClose,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  codePreview?: string;
  footer?: React.ReactNode;
  onClose: () => void;
}) {
  const { t } = useShowcaseI18n();
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const dragOffsetRef = React.useRef({ x: 0, y: 0 });
  const [position, setPosition] = React.useState({ x: 0, y: 96 });
  const [hasPosition, setHasPosition] = React.useState(false);

  React.useEffect(() => {
    if (hasPosition || typeof window === "undefined") {
      return;
    }

    const panelWidth = 420;
    setPosition({
      x: Math.max(window.innerWidth - panelWidth - 32, 24),
      y: 96,
    });
    setHasPosition(true);
  }, [hasPosition]);

  React.useEffect(() => {
    if (!panelRef.current) {
      return;
    }

    panelRef.current.style.setProperty("--showcase-panel-left", `${position.x}px`);
    panelRef.current.style.setProperty("--showcase-panel-top", `${position.y}px`);
  }, [position]);

  React.useEffect(() => {
    function handlePointerMove(event: PointerEvent) {
      setPosition({
        x: Math.max(event.clientX - dragOffsetRef.current.x, 16),
        y: Math.max(event.clientY - dragOffsetRef.current.y, 16),
      });
    }

    function handlePointerUp() {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    }

    const panelElement = panelRef.current;
    if (!panelElement) {
      return;
    }
    const panelNode = panelElement;

    function handlePointerDown(event: Event) {
      if (!(event instanceof PointerEvent)) {
        return;
      }

      const rect = panelNode.getBoundingClientRect();
      dragOffsetRef.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };

      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    }

    const dragHandle = panelNode.querySelector(".showcase-floating-header") as HTMLElement | null;
    dragHandle?.addEventListener("pointerdown", handlePointerDown);

    return () => {
      dragHandle?.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  return (
    <div ref={panelRef} className="showcase-floating-panel">
      <div className="showcase-floating-header">
        <div>
          <h3>{title}</h3>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        <button className="showcase-floating-close" onClick={onClose} type="button" aria-label={t("config.closeAria")}>
          ×
        </button>
      </div>
      <div className="showcase-floating-body">{children}</div>
      {codePreview ? (
        <div className="showcase-code-card">
          <div className="showcase-code-card-header">{t("config.code")}</div>
          <pre className="showcase-code-block"><code>{codePreview}</code></pre>
        </div>
      ) : null}
      {footer ? <div className="showcase-floating-footer">{footer}</div> : null}
    </div>
  );
}

function ConfigTrigger({ onClick }: { onClick: () => void }) {
  const { t } = useShowcaseI18n();
  return (
    <button className="showcase-config-trigger" onClick={onClick} title={t("config.trigger")} type="button">
      i
    </button>
  );
}

function DemoCard({
  title,
  description,
  onConfigure,
  children,
}: {
  title: string;
  description: string;
  onConfigure: () => void;
  children: React.ReactNode;
}) {
  return (
    <Card className="showcase-demo-card">
      <div className="showcase-demo-header">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <ConfigTrigger onClick={onConfigure} />
      </div>
      <div className="showcase-demo-preview">{children}</div>
    </Card>
  );
}

function PropertyEditor({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="showcase-property-editor">
      <div className="showcase-property-copy">
        <strong>{label}</strong>
        <p>{description}</p>
      </div>
      <div className="showcase-property-control">{children}</div>
    </div>
  );
}

function parseOptions(optionsText: string) {
  return optionsText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [value, label] = line.split(":");
      return { label: (label ?? value).trim(), value: value.trim() };
    });
}

function parseTableRows(rowsText: string) {
  return rowsText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split("|").map((cell) => cell.trim()));
}

function quote(value: string) {
  return JSON.stringify(value);
}

function toCsvValue(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

function downloadCsv(fileName: string, headers: string[], rows: string[][]) {
  const content = [
    headers.map((header) => toCsvValue(header)).join(","),
    ...rows.map((row) => row.map((cell) => toCsvValue(cell)).join(",")),
  ].join("\n");

  const csvBlob = new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(csvBlob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function renderProp(name: string, value: string | boolean | number | undefined, kind: "string" | "boolean" | "number" = "string") {
  if (value === undefined) {
    return null;
  }

  if (kind === "boolean") {
    return `${name}={${value ? "true" : "false"}}`;
  }

  if (kind === "number") {
    return `${name}={${value}}`;
  }

  return `${name}=${quote(String(value))}`;
}

function joinProps(values: Array<string | null>) {
  return values.filter(Boolean).join("\n  ");
}

function buildFactoryExample(factoryName: string, componentName: string, body: string) {
  return [
    'import React from "react";',
    `import { ${factoryName} } from "@lunarq/frontend-shared/components";`,
    "",
    `const { ${componentName} } = ${factoryName}(React);`,
    "",
    body,
  ].join("\n");
}

function buildComponentExample(importLine: string, body: string) {
  return [
    'import React from "react";',
    importLine,
    "",
    body,
  ].join("\n");
}

function renderOptionNodes(options: ReadonlyArray<{ label: string; value: string }>) {
  return options.map((option) => React.createElement("option", {
    key: `${option.value}:${option.label}`,
    value: option.value,
  }, option.label));
}

function buildLunarqNavItems(t: TranslateFn): AdminNavItem[] {
  return [
    { to: "/app", end: true, label: t("nav.overview"), icon: "📊" },
    {
      to: "/app/help",
      label: t("nav.help"),
      icon: "❓",
      children: [
        { to: "/app/help/components", label: t("nav.components"), icon: "🧩" },
        { to: "/app/help/hooks", label: t("nav.hooks"), icon: "🪝" },
        { to: "/app/help/theme", label: t("nav.theme"), icon: "🎨" },
        { to: "/app/help/admin", label: t("nav.admin"), icon: "🛡️" },
        { to: "/app/help/auth", label: t("nav.auth"), icon: "🔐" },
        { to: "/app/help/maintenance", label: t("nav.maintenance"), icon: "🔧" },
        { to: "/app/help/utils", label: t("nav.utils"), icon: "🧰" },
      ],
    },
    { to: "/app/reports", label: t("nav.reports"), icon: "📈" },
    { to: "/app/settings", label: t("nav.settings"), icon: "⚙️" },
  ];
}

function buildFluentNavItems(t: TranslateFn): AdminNavItem[] {
  return [
    { to: "/app", end: true, label: t("nav.overview"), icon: fluentIcons.overview },
    {
      to: "/app/help",
      label: t("nav.help"),
      icon: fluentIcons.help,
      children: [
        { to: "/app/help/components", label: t("nav.components"), icon: fluentIcons.components },
        { to: "/app/help/hooks", label: t("nav.hooks"), icon: fluentIcons.hooks },
        { to: "/app/help/theme", label: t("nav.theme"), icon: fluentIcons.theme },
        { to: "/app/help/admin", label: t("nav.admin"), icon: fluentIcons.admin },
        { to: "/app/help/auth", label: t("nav.auth"), icon: fluentIcons.auth },
        {
          to: "/app/help/maintenance",
          label: t("nav.maintenance"),
          icon: fluentIcons.maintenance,
        },
        { to: "/app/help/utils", label: t("nav.utils"), icon: fluentIcons.utils },
      ],
    },
    { to: "/app/reports", label: t("nav.reports"), icon: fluentIcons.reports },
    { to: "/app/settings", label: t("nav.settings"), icon: fluentIcons.settings },
  ];
}

function readLookAndFeel(): "lunarq" | "fluent" {
  if (typeof document === "undefined") {
    return "lunarq";
  }
  return document.documentElement.dataset.lookAndFeel === "fluent" ? "fluent" : "lunarq";
}

function useLookAndFeel(): "lunarq" | "fluent" {
  const [lookAndFeel, setLookAndFeel] = React.useState<"lunarq" | "fluent">(readLookAndFeel);
  React.useEffect(() => {
    function sync() {
      setLookAndFeel(readLookAndFeel());
    }
    sync();
    document.addEventListener("lunarq:themechange", sync);
    return () => document.removeEventListener("lunarq:themechange", sync);
  }, []);
  return lookAndFeel;
}
const mockUserManager = {
  async getUser() {
    return {
      profile: {
        name: "System Administrator",
        email: "admin@lunarq.com",
        sub: "system-admin-1",
        roles: ["system administrator"],
      },
      access_token: null,
      scope: "openid profile email roles",
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
    };
  },
};


const buttonTypeOptions = [
  { label: "button", value: "button" },
  { label: "submit", value: "submit" },
  { label: "reset", value: "reset" },
];

const fieldVariantOptions = [
  { label: "form-group", value: "form-group" },
  { label: "field", value: "field" },
];

const emptyStateWrapperOptions = [
  { label: "div", value: "div" },
  { label: "section", value: "section" },
];

function LocaleFormatPreview() {
  const i18n = useShowcaseI18n();
  const { t } = i18n;
  const sampleDate = new Date("2026-07-20T09:30:00");
  const formatLocale = resolveShowcaseFormatLocale(i18n.locale);
  const currency = resolveShowcaseCurrency(i18n.locale);
  const symbol = getShowcaseCurrencySymbol(i18n);

  return (
    <PanelSection
      eyebrow={t("format.preview.eyebrow")}
      title={t("format.preview.title")}
      meta={`${formatLocale} · ${currency}`}
      compact
    >
      <div className="showcase-format-preview">
        <div>
          <strong>{t("format.preview.date")}</strong>
          <span>{i18n.formatDate(sampleDate)}</span>
        </div>
        <div>
          <strong>{t("format.preview.dateTime")}</strong>
          <span>{i18n.formatDateTime(sampleDate)}</span>
        </div>
        <div>
          <strong>{t("format.preview.number")}</strong>
          <span>{i18n.formatNumber(12345.67)}</span>
        </div>
        <div>
          <strong>{t("format.preview.currency")}</strong>
          <span>{i18n.formatCurrency(12500.5)}</span>
        </div>
        <div>
          <strong>{t("format.preview.symbol")}</strong>
          <span>{symbol}</span>
        </div>
      </div>
    </PanelSection>
  );
}

function ShowcaseContent() {
  const i18n = useShowcaseI18n();
  const { t } = i18n;
  const currencySymbol = getShowcaseCurrencySymbol(i18n);

  const statIconOptions = [
    { label: t("config.icon.clipboard"), value: "📋" },
    { label: t("config.icon.check"), value: "☑️" },
    { label: t("config.icon.calendar"), value: "🗓️" },
    { label: t("config.icon.money"), value: "💰" },
    { label: t("config.icon.target"), value: "🎯" },
    { label: t("config.icon.trophy"), value: "🏆" },
    { label: t("config.icon.gift"), value: "🎁" },
    { label: t("config.icon.chart"), value: "📈" },
    { label: t("config.icon.users"), value: "👥" },
    { label: t("config.icon.warning"), value: "⚠️" },
    { label: t("config.icon.sparkles"), value: "✨" },
    { label: t("config.icon.none"), value: "" },
  ];

  const buttonVariantOptions = [
    { label: t("config.variant.primary"), value: "primary" },
    { label: t("config.variant.secondary"), value: "secondary" },
    { label: t("config.variant.warning"), value: "warning" },
    { label: t("config.variant.danger"), value: "danger" },
    { label: t("config.variant.outlined"), value: "outlined" },
  ];

  const [activeConfig, setActiveConfig] = React.useState<ConfigKey | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [popupMode, setPopupMode] = React.useState<"create" | "edit" | null>(null);
  const [popupEditingId, setPopupEditingId] = React.useState<string | null>(null);
  const [popupDraft, setPopupDraft] = React.useState({ name: "", owner: "", budget: "0", active: true });
  const [popupRows, setPopupRows] = React.useState<PopupDemoRow[]>([
    { id: "1", name: "Summer Campaign", owner: "Marketing", budget: "12000", active: true },
    { id: "2", name: "Loyalty Bonus", owner: "Growth", budget: "4500", active: false },
  ]);
  const [buttonConfig, setButtonConfig] = React.useState({ className: "", disabled: false, label: t("demo.defaults.buttonLabel"), type: "button" as const, variant: "primary" as const });
  const [statusBadgeConfig, setStatusBadgeConfig] = React.useState({ status: "active" });
  const [statusMessageConfig, setStatusMessageConfig] = React.useState({ className: "", detail: t("demo.defaults.statusMessageDetail"), title: t("demo.defaults.statusMessageTitle"), tone: "success" as const });
  const [statsConfig, setStatsConfig] = React.useState({
    cardOneAccent: "#60a5fa",
    cardOneIcon: "📋",
    cardOneLabel: t("demo.defaults.statOneLabel"),
    cardOneValue: "0",
    cardTwoAccent: "#a3e635",
    cardTwoIcon: "☑️",
    cardTwoLabel: t("demo.defaults.statTwoLabel"),
    cardTwoValue: "0",
    cardThreeAccent: "",
    cardThreeIcon: "🎯",
    cardThreeLabel: t("demo.defaults.statThreeLabel"),
    cardThreeValue: "0",
  });
  const [textFieldConfig, setTextFieldConfig] = React.useState({ className: "", disabled: false, htmlFor: "showcase-text-field", inputClassName: "", label: t("section.popup.name"), name: "name", placeholder: "Acme Supplier", required: false, value: "" , variant: "form-group" as FieldVariant});
  const [selectFieldConfig, setSelectFieldConfig] = React.useState({ className: "", disabled: false, htmlFor: "showcase-select-field", inputClassName: "", label: t("browse.col.type"), name: "type", optionsText: "cash:Cash\nvoucher:Voucher\ngift-card:Gift Card", required: false, title: "Prize type", value: "cash", variant: "form-group" as FieldVariant});
  const [textAreaFieldConfig, setTextAreaFieldConfig] = React.useState({ className: "", disabled: false, htmlFor: "showcase-textarea-field", inputClassName: "", label: t("demo.defaults.fieldNotes"), name: "notes", placeholder: "Add notes", required: false, rows: 4, value: "", variant: "form-group" as FieldVariant});
  const [numberFieldConfig, setNumberFieldConfig] = React.useState({ className: "", disabled: false, htmlFor: "showcase-number-field", inputClassName: "", label: t("demo.defaults.fieldQuantity"), max: "100", min: "0", name: "quantity", placeholder: "0", required: false, step: "1", value: "12", variant: "form-group" as FieldVariant});
  const [currencyFieldConfig, setCurrencyFieldConfig] = React.useState({ className: "", disabled: false, htmlFor: "showcase-currency-field", inputClassName: "", label: t("section.popup.budget"), max: "100000", min: "0", name: "budget", placeholder: "0.00", prefix: currencySymbol, required: false, step: "0.01", value: "5000", variant: "form-group" as FieldVariant});
  const [dateFieldConfig, setDateFieldConfig] = React.useState({ className: "", disabled: false, htmlFor: "showcase-date-field", inputClassName: "", label: t("demo.defaults.fieldDate"), max: "", min: "", name: "scheduledDate", required: false, value: "2026-06-09", variant: "form-group" as FieldVariant});
  const [timeFieldConfig, setTimeFieldConfig] = React.useState({ className: "", disabled: false, htmlFor: "showcase-time-field", inputClassName: "", label: t("demo.defaults.fieldTime"), max: "", min: "", name: "scheduledTime", required: false, value: "09:30", variant: "form-group" as FieldVariant});
  const [dateTimeFieldConfig, setDateTimeFieldConfig] = React.useState({ className: "", disabled: false, htmlFor: "showcase-datetime-field", inputClassName: "", label: t("demo.defaults.fieldDateTime"), max: "", min: "", name: "scheduledAt", required: false, value: "2026-06-09T09:30", variant: "form-group" as FieldVariant});
  const [checkboxFieldConfig, setCheckboxFieldConfig] = React.useState({ checked: true, disabled: false, label: t("demo.defaults.checkboxActive"), name: "active" });
  const [dataTableConfig, setDataTableConfig] = React.useState({ headersText: "Name|Status|Updated", rowsText: "Prize Supplier A|Active|09 Jun 2026\nPrize Supplier B|Inactive|08 Jun 2026" });
  const [emptyStateConfig, setEmptyStateConfig] = React.useState({ as: "div" as "div" | "section", className: "", detail: t("demo.defaults.emptyDetail"), framed: false, title: t("demo.defaults.emptyTitle") });
  const [modalConfig, setModalConfig] = React.useState({ body: t("demo.defaults.modalBody"), footerLabel: t("demo.defaults.modalFooter"), showCloseButton: true, subtitle: t("demo.defaults.modalSubtitle"), title: t("demo.defaults.modalTitle") });
  const [popupFormConfig, setPopupFormConfig] = React.useState({
    closeOnOverlayClick: true,
    createSubtitle: t("demo.defaults.popupCreateSubtitle"),
    createTitle: t("demo.defaults.popupCreateTitle"),
    draggable: true,
    editSubtitle: t("demo.defaults.popupEditSubtitle"),
    editTitle: t("demo.defaults.popupEditTitle"),
  });
  const [defaultBrowseView, setDefaultBrowseView] = React.useState<"table" | "grid" | "calendar">("grid");
  const [defaultSearchValue, setDefaultSearchValue] = React.useState("");
  const [defaultBrowseSort, setDefaultBrowseSort] = React.useState<DataTableSortState>(null);
  const [opsBrowseView, setOpsBrowseView] = React.useState<"table" | "grid" | "calendar">("table");
  const [opsSearchValue, setOpsSearchValue] = React.useState("");
  const [opsBrowseSort, setOpsBrowseSort] = React.useState<DataTableSortState>(null);
  const [opsStatusFilter, setOpsStatusFilter] = React.useState("");
  const [opsTypeFilter, setOpsTypeFilter] = React.useState("");
  const [calendarBrowseView, setCalendarBrowseView] = React.useState<"table" | "grid" | "calendar">("calendar");
  const [calendarScope, setCalendarScope] = React.useState<"day" | "month" | "year">("month");
  const [calendarSearchValue, setCalendarSearchValue] = React.useState("");
  const [calendarBrowseSort, setCalendarBrowseSort] = React.useState<DataTableSortState>(null);
  const [calendarStatusFilter, setCalendarStatusFilter] = React.useState("");
  const [selectedCalendarDay, setSelectedCalendarDay] = React.useState<Date | null>(null);
  const [calendarCursor, setCalendarCursor] = React.useState(() => new Date(2026, 6, 1));

  const statusOptions = ["active", "inactive", "completed", "draft", "pending"];
  const toneOptions = ["info", "success", "warning", "error"] as const;

  const statsItems = [
    { accentColor: statsConfig.cardOneAccent || undefined, icon: statsConfig.cardOneIcon, label: statsConfig.cardOneLabel, value: statsConfig.cardOneValue },
    { accentColor: statsConfig.cardTwoAccent || undefined, icon: statsConfig.cardTwoIcon, label: statsConfig.cardTwoLabel, value: statsConfig.cardTwoValue },
    { accentColor: statsConfig.cardThreeAccent || undefined, icon: statsConfig.cardThreeIcon, label: statsConfig.cardThreeLabel, value: statsConfig.cardThreeValue },
  ];

  const { optionsText: selectOptionsText, ...selectFieldProps } = selectFieldConfig;
  const selectOptions = parseOptions(selectOptionsText);
  const tableHeaders = dataTableConfig.headersText.split("|").map((header) => header.trim()).filter(Boolean);
  const tableRows = parseTableRows(dataTableConfig.rowsText);
  const [defaultBrowseRows, setDefaultBrowseRows] = React.useState([
    { name: "Summer Campaign", status: "active", owner: "Marketing Team" },
    { name: "Weekly Redemptions", status: "pending", owner: "Ops Team" },
    { name: "Season Finale", status: "scheduled", owner: "Events Team" },
    { name: "Referral Burst", status: "active", owner: "Growth Team" },
  ]);
  const [opsBrowseRows, setOpsBrowseRows] = React.useState([
    { award: "Welcome Voucher", status: "pending", type: "instant", recipient: "A. Nkosi" },
    { award: "Loyalty Bonus", status: "notified", type: "scheduled", recipient: "T. Adams" },
    { award: "July Cashback", status: "redeemed", type: "instant", recipient: "M. Daniels" },
    { award: "Weekend Draw", status: "pending", type: "scheduled", recipient: "P. Molefe" },
  ]);
  const [calendarBrowseRows, setCalendarBrowseRows] = React.useState([
    { campaign: "July Sprint Promo", status: "scheduled", startDate: "2026-07-10", endDate: "2026-07-24" },
    { campaign: "Back to School", status: "scheduled", startDate: "2026-08-01", endDate: "2026-08-31" },
    { campaign: "Spring Lucky Draw", status: "active", startDate: "2026-09-15", endDate: "2026-10-10" },
    { campaign: "Holiday Mega Prize", status: "completed", startDate: "2026-12-01", endDate: "2026-12-24" },
    { campaign: "Flash Friday", status: "active", startDate: "2026-07-18", endDate: "2026-07-20" },
  ]);

  const defaultFilteredRows = defaultBrowseRows.filter((row) => {
    const query = defaultSearchValue.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return row.name.toLowerCase().includes(query) || row.status.toLowerCase().includes(query) || row.owner.toLowerCase().includes(query);
  });

  const defaultSortedRows = sortBrowseRows(defaultFilteredRows, defaultBrowseSort, (row, columnId) => {
    if (columnId === "status") {
      return row.status;
    }
    if (columnId === "owner") {
      return row.owner;
    }
    return row.name;
  });

  const opsFilteredRows = opsBrowseRows.filter((row) => {
    const query = opsSearchValue.trim().toLowerCase();
    const matchesSearch = !query
      || row.award.toLowerCase().includes(query)
      || row.status.toLowerCase().includes(query)
      || row.type.toLowerCase().includes(query)
      || row.recipient.toLowerCase().includes(query);
    const matchesStatus = !opsStatusFilter || row.status === opsStatusFilter;
    const matchesType = !opsTypeFilter || row.type === opsTypeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const opsSortedRows = sortBrowseRows(opsFilteredRows, opsBrowseSort, (row, columnId) => {
    if (columnId === "status") {
      return row.status;
    }
    if (columnId === "type") {
      return row.type;
    }
    if (columnId === "recipient") {
      return row.recipient;
    }
    return row.award;
  });

  const calendarFilteredRows = calendarBrowseRows.filter((row) => {
    const query = calendarSearchValue.trim().toLowerCase();
    const matchesSearch = !query
      || row.campaign.toLowerCase().includes(query)
      || row.status.toLowerCase().includes(query)
      || row.startDate.toLowerCase().includes(query)
      || row.endDate.toLowerCase().includes(query);
    const matchesStatus = !calendarStatusFilter || row.status === calendarStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const calendarSortedRows = sortBrowseRows(calendarFilteredRows, calendarBrowseSort, (row, columnId) => {
    if (columnId === "status") {
      return row.status;
    }
    if (columnId === "startDate") {
      return row.startDate;
    }
    if (columnId === "endDate") {
      return row.endDate;
    }
    return row.campaign;
  });

  const showcaseCalendarYear = calendarCursor.getFullYear();
  const showcaseCalendarMonth = calendarCursor.getMonth() + 1;
  const monthLabel = new Date(showcaseCalendarYear, showcaseCalendarMonth - 1, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
  const selectedDayTitle = selectedCalendarDay?.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const firstDayIndex = new Date(showcaseCalendarYear, showcaseCalendarMonth - 1, 1).getDay();
  const daysInMonth = new Date(showcaseCalendarYear, showcaseCalendarMonth, 0).getDate();
  const calendarCells: Array<number | null> = [
    ...Array.from({ length: firstDayIndex }, () => null),
    ...Array.from({ length: daysInMonth }, (_, dayIndex) => dayIndex + 1),
  ];
  const totalCells = Math.ceil(calendarCells.length / 7) * 7;
  const paddedCalendarCells = [
    ...calendarCells,
    ...Array.from({ length: totalCells - calendarCells.length }, () => null),
  ];
  const eventsByDay = React.useMemo(() => {
    const eventsMap: Record<number, typeof calendarFilteredRows> = {};
    for (const row of calendarFilteredRows) {
      const startDate = new Date(`${row.startDate}T00:00:00`);
      const endDate = new Date(`${row.endDate}T00:00:00`);
      if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
        continue;
      }

      const eventStart = startDate;
      const eventEnd = endDate;
      const cursor = new Date(eventStart.getTime());

      while (cursor <= eventEnd) {
        if (cursor.getFullYear() === showcaseCalendarYear && cursor.getMonth() === showcaseCalendarMonth - 1) {
          const dayOfMonth = cursor.getDate();
          const current = eventsMap[dayOfMonth] ?? [];
          eventsMap[dayOfMonth] = [...current, row];
        }

        cursor.setDate(cursor.getDate() + 1);
      }
    }
    return eventsMap;
  }, [calendarFilteredRows, showcaseCalendarMonth, showcaseCalendarYear]);

  function closeConfigModal() {
    setActiveConfig(null);
  }

  function openPopupCreate() {
    setPopupEditingId(null);
    setPopupDraft({ name: "", owner: "", budget: "0", active: true });
    setPopupMode("create");
  }

  function openPopupEdit(row: PopupDemoRow) {
    setPopupEditingId(row.id);
    setPopupDraft({
      name: row.name,
      owner: row.owner,
      budget: row.budget,
      active: row.active,
    });
    setPopupMode("edit");
  }

  function closePopupForm() {
    setPopupMode(null);
    setPopupEditingId(null);
  }

  function savePopupForm(event: { preventDefault: () => void }) {
    event.preventDefault();
    if (!popupDraft.name.trim()) {
      return;
    }

    if (popupMode === "create") {
      setPopupRows((current) => [
        ...current,
        {
          id: String(Date.now()),
          name: popupDraft.name.trim(),
          owner: popupDraft.owner.trim() || "Unassigned",
          budget: popupDraft.budget || "0",
          active: popupDraft.active,
        },
      ]);
    } else if (popupMode === "edit" && popupEditingId) {
      setPopupRows((current) =>
        current.map((row) =>
          row.id === popupEditingId
            ? {
                ...row,
                name: popupDraft.name.trim(),
                owner: popupDraft.owner.trim() || "Unassigned",
                budget: popupDraft.budget || "0",
                active: popupDraft.active,
              }
            : row,
        ),
      );
    }

    closePopupForm();
  }

  function showPreviousCalendarMonth() {
    setCalendarCursor((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1));
  }

  function showNextCalendarMonth() {
    setCalendarCursor((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1));
  }

  function showCurrentCalendarMonth() {
    const now = new Date();
    setCalendarCursor(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedCalendarDay(null);
  }

  function openCalendarDay(dayOfMonth: number) {
    setSelectedCalendarDay(new Date(showcaseCalendarYear, showcaseCalendarMonth - 1, dayOfMonth));
  }

  function closeCalendarDay() {
    setSelectedCalendarDay(null);
  }

  function exportDefaultBrowseRows() {
    downloadCsv(
      "competitions-export.csv",
      ["Name", "Status", "Owner"],
      defaultSortedRows.map((row) => [row.name, row.status, row.owner]),
    );
  }

  function exportOpsBrowseRows() {
    downloadCsv(
      "awards-export.csv",
      ["Award", "Status", "Type", "Recipient"],
      opsSortedRows.map((row) => [row.award, row.status, row.type, row.recipient]),
    );
  }

  function exportCalendarBrowseRows() {
    downloadCsv(
      "campaigns-export.csv",
      ["Campaign", "Status", "Start Date", "End Date"],
      calendarSortedRows.map((row) => [row.campaign, row.status, row.startDate, row.endDate]),
    );
  }

  function renderConfigModal() {
    if (!activeConfig) {
      return null;
    }

    switch (activeConfig) {
      case "button":
        return (
          <FloatingPanel title={t("config.button.title")} subtitle={t("config.button.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildFactoryExample("createButton", "Button", `export function Example() {
  return (
    <Button\n+      ${joinProps([
            renderProp("variant", buttonConfig.variant),
            renderProp("type", buttonConfig.type),
            buttonConfig.disabled ? renderProp("disabled", true, "boolean") : null,
            buttonConfig.className ? renderProp("className", buttonConfig.className) : null,
      ])}\n+    >\n+      ${buttonConfig.label}\n+    </Button>
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.buttonDesc")}>
                <TextField htmlFor="button-label" label={t("config.prop.label")} value={buttonConfig.label} onChange={(event: InputChangeEvent) => setButtonConfig((current) => ({ ...current, label: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.variant")} description={t("config.prop.variant.buttonDesc")}>
                <ShowcaseSelectField htmlFor="button-variant" label={t("config.prop.variant")} title="Button variant" value={buttonConfig.variant} onChange={(event: SelectChangeEvent) => setButtonConfig((current) => ({ ...current, variant: event.target.value as typeof current.variant }))}>
                  {renderOptionNodes(buttonVariantOptions)}
                </ShowcaseSelectField>
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.buttonType")} description={t("config.prop.buttonType.desc")}>
                <ShowcaseSelectField htmlFor="button-type" label={t("config.prop.buttonType")} title="Button type" value={buttonConfig.type} onChange={(event: SelectChangeEvent) => setButtonConfig((current) => ({ ...current, type: event.target.value as typeof current.type }))}>
                  {renderOptionNodes(buttonTypeOptions)}
                </ShowcaseSelectField>
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.disabled")} description={t("config.prop.disabled.buttonDesc")}>
                <CheckboxField checked={buttonConfig.disabled} label={t("config.prop.disabled")} onChange={(event: InputChangeEvent) => setButtonConfig((current) => ({ ...current, disabled: event.target.checked }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.customClass")} description={t("config.prop.customClass.buttonDesc")}>
                <TextField htmlFor="button-class-name" label={t("config.prop.customClass")} value={buttonConfig.className} onChange={(event: InputChangeEvent) => setButtonConfig((current) => ({ ...current, className: event.target.value }))} />
              </PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "statusBadge":
        return (
          <FloatingPanel title={t("config.statusBadge.title")} subtitle={t("config.statusBadge.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildFactoryExample("createStatusBadge", "StatusBadge", `export function Example() {
  return (
    <StatusBadge\n+      ${renderProp("status", statusBadgeConfig.status)}\n+    />
  );
}`)}>
            <PropertyEditor label={t("config.prop.status")} description={t("config.prop.status.badgeDesc")}>
              <ShowcaseSelectField htmlFor="status-badge-status" label={t("config.prop.status")} title="Status badge value" value={statusBadgeConfig.status} onChange={(event: SelectChangeEvent) => setStatusBadgeConfig({ status: event.target.value })}>
                {renderOptionNodes(statusOptions.map((status) => ({ label: status, value: status })))}
              </ShowcaseSelectField>
            </PropertyEditor>
          </FloatingPanel>
        );
      case "statusMessage":
        return (
          <FloatingPanel title={t("config.statusMessage.title")} subtitle={t("config.statusMessage.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildFactoryExample("createStatusMessage", "StatusMessage", `export function Example() {
  return (
    <StatusMessage\n+      ${joinProps([
            renderProp("title", statusMessageConfig.title),
            renderProp("detail", statusMessageConfig.detail),
            renderProp("tone", statusMessageConfig.tone),
            statusMessageConfig.className ? renderProp("className", statusMessageConfig.className) : null,
      ])}\n+    />
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.title")} description={t("config.prop.title.messageDesc")}>
                <TextField htmlFor="status-message-title" label={t("config.prop.title")} value={statusMessageConfig.title} onChange={(event: InputChangeEvent) => setStatusMessageConfig((current) => ({ ...current, title: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.detail")} description={t("config.prop.detail.messageDesc")}>
                <TextAreaField htmlFor="status-message-detail" label={t("config.prop.detail")} rows={4} value={statusMessageConfig.detail} onChange={(event: TextAreaChangeEvent) => setStatusMessageConfig((current) => ({ ...current, detail: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.tone")} description={t("config.prop.tone.desc")}>
                <ShowcaseSelectField htmlFor="status-message-tone" label={t("config.prop.tone")} title="Status message tone" value={statusMessageConfig.tone} onChange={(event: SelectChangeEvent) => setStatusMessageConfig((current) => ({ ...current, tone: event.target.value as typeof current.tone }))}>
                  {renderOptionNodes(toneOptions.map((tone) => ({ label: tone, value: tone })))}
                </ShowcaseSelectField>
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.customClass")} description={t("config.prop.customClass.messageDesc")}>
                <TextField htmlFor="status-message-class-name" label={t("config.prop.customClass")} value={statusMessageConfig.className} onChange={(event: InputChangeEvent) => setStatusMessageConfig((current) => ({ ...current, className: event.target.value }))} />
              </PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "statsGrid":
        return (
          <FloatingPanel title={t("config.statsGrid.title")} subtitle={t("config.statsGrid.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildFactoryExample("createStatsGrid", "StatsGrid", `export function Example() {
  return (
    <StatsGrid
      items={[
${statsItems.map((item) => `        { label: ${quote(String(item.label))}, value: ${quote(String(item.value))}, icon: ${quote(String(item.icon ?? ""))}${item.accentColor ? `, accentColor: ${quote(item.accentColor)}` : ""} }`).join(",\n")}
      ]}
    />
  );
}`)}>
            <div className="showcase-property-grid">
              {[
                ["cardOne", t("config.stats.cardOne")],
                ["cardTwo", t("config.stats.cardTwo")],
                ["cardThree", t("config.stats.cardThree")],
              ].map(([prefix, label]) => (
                <div key={prefix} className="showcase-property-cluster">
                  <h4>{label}</h4>
                  <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.desc")}>
                    <TextField htmlFor={`${prefix}-label`} label={t("config.prop.label")} value={statsConfig[`${prefix}Label` as keyof typeof statsConfig] as string} onChange={(event: InputChangeEvent) => setStatsConfig((current) => ({ ...current, [`${prefix}Label`]: event.target.value }))} />
                  </PropertyEditor>
                  <PropertyEditor label={t("config.prop.value")} description={t("config.prop.value.textDesc")}>
                    <TextField htmlFor={`${prefix}-value`} label={t("config.prop.value")} value={statsConfig[`${prefix}Value` as keyof typeof statsConfig] as string} onChange={(event: InputChangeEvent) => setStatsConfig((current) => ({ ...current, [`${prefix}Value`]: event.target.value }))} />
                  </PropertyEditor>
                  <PropertyEditor label={t("config.prop.icon")} description={t("config.prop.icon.desc")}>
                    <ShowcaseSelectField htmlFor={`${prefix}-icon`} label={t("config.prop.icon")} title={`Icon for ${label}`} value={statsConfig[`${prefix}Icon` as keyof typeof statsConfig] as string} onChange={(event: SelectChangeEvent) => setStatsConfig((current) => ({ ...current, [`${prefix}Icon`]: event.target.value }))}>
                      {renderOptionNodes(statIconOptions)}
                    </ShowcaseSelectField>
                  </PropertyEditor>
                  <PropertyEditor label={t("config.prop.accentColor")} description={t("config.prop.accentColor.desc")}>
                    <TextField htmlFor={`${prefix}-accent`} label={t("config.prop.accentColor")} placeholder="#60a5fa" value={statsConfig[`${prefix}Accent` as keyof typeof statsConfig] as string} onChange={(event: InputChangeEvent) => setStatsConfig((current) => ({ ...current, [`${prefix}Accent`]: event.target.value }))} />
                  </PropertyEditor>
                </div>
              ))}
            </div>
          </FloatingPanel>
        );
      case "browseDefault":
        return (
          <FloatingPanel title={t("config.browseDefault.title")} subtitle={t("config.browseDefault.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { createBrowseListControls, createButton } from "@lunarq/frontend-shared";', `const BrowseListControls = createBrowseListControls(React);
const Button = createButton(React);

export function Example() {
  const [viewMode, setViewMode] = React.useState<"table" | "grid" | "calendar">("grid");
  const [searchValue, setSearchValue] = React.useState("");
  const [items, setItems] = React.useState([
    { name: "Summer Campaign", status: "Active", owner: "Marketing Team" },
  ]);

  return (
    <>
      <BrowseListControls
        heading="Competitions"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        searchValue={searchValue}
        searchPlaceholder="Search competitions..."
        onSearchChange={setSearchValue}
        onExportToExcel={() => {}}
        exportLabel="Export to Excel"
        customControls={[
          <Button
            key="add"
            onClick={() =>
              setItems((current) => [
                ...current,
                { name: \`New Competition \${current.length + 1}\`, status: "Draft", owner: "You" },
              ])
            }
          >
            Add Competition
          </Button>,
        ]}
      />
      {/* Render items below — BrowseListControls does not own the list */}
      <ul>
        {items.map((item) => (
          <li key={item.name}>{item.name}</li>
        ))}
      </ul>
    </>
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.intent")} description={t("config.prop.intent.defaultDesc")}>
                <p className="showcase-copy">Keep list items in page state. Pass an Add button through customControls and append to that state when clicked.</p>
              </PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "browseFilters":
        return (
          <FloatingPanel title={t("config.browseFilters.title")} subtitle={t("config.browseFilters.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { createBrowseListControls, createButton } from "@lunarq/frontend-shared";', `const BrowseListControls = createBrowseListControls(React);
const Button = createButton(React);

export function Example() {
  const [viewMode, setViewMode] = React.useState<"table" | "grid" | "calendar">("table");
  const [searchValue, setSearchValue] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [type, setType] = React.useState("");
  const [items, setItems] = React.useState([
    { award: "Welcome Voucher", status: "pending", type: "instant" },
  ]);

  return (
    <>
      <BrowseListControls
        heading="Awards"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        searchValue={searchValue}
        searchPlaceholder="Search awards..."
        onSearchChange={setSearchValue}
        onExportToExcel={() => {}}
        exportLabel="Export Awards"
        filters={[
          {
            id: "status",
            label: "Status",
            value: status,
            onChange: setStatus,
            options: [{ value: "", label: "All Statuses" }, { value: "pending", label: "Pending" }],
          },
          {
            id: "type",
            label: "Type",
            value: type,
            onChange: setType,
            options: [{ value: "", label: "All Types" }, { value: "instant", label: "Instant" }],
          },
        ]}
        customControls={[
          <Button
            key="add"
            onClick={() =>
              setItems((current) => [
                ...current,
                { award: \`New Award \${current.length + 1}\`, status: "pending", type: "instant" },
              ])
            }
          >
            Add Award
          </Button>,
        ]}
      />
      <ul>
        {items.map((item) => (
          <li key={item.award}>{item.award}</li>
        ))}
      </ul>
    </>
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.intent")} description={t("config.prop.intent.filtersDesc")}>
                <p className="showcase-copy">Useful when list pages need custom filtering dimensions like status, type, ownership, or region — plus a create action in customControls.</p>
              </PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "browseCalendar":
        return (
          <FloatingPanel title={t("config.browseCalendar.title")} subtitle={t("config.browseCalendar.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { createBrowseListControls, createButton } from "@lunarq/frontend-shared";', `const BrowseListControls = createBrowseListControls(React);
const Button = createButton(React);

export function Example() {
  const [viewMode, setViewMode] = React.useState<"table" | "grid" | "calendar">("calendar");
  const [searchValue, setSearchValue] = React.useState("");
  const [items, setItems] = React.useState([
    { campaign: "July Sprint Promo", status: "scheduled", startDate: "2026-07-10" },
  ]);

  return (
    <>
      <BrowseListControls
        heading="Campaigns"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        allowCalendarView
        searchValue={searchValue}
        searchPlaceholder="Search campaigns..."
        onSearchChange={setSearchValue}
        onExportToExcel={() => {}}
        customControls={[
          <Button
            key="add"
            onClick={() =>
              setItems((current) => [
                ...current,
                { campaign: \`New Campaign \${current.length + 1}\`, status: "draft", startDate: "2026-07-20" },
              ])
            }
          >
            Add Campaign
          </Button>,
        ]}
      />
      <ul>
        {items.map((item) => (
          <li key={item.campaign}>{item.campaign}</li>
        ))}
      </ul>
    </>
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.intent")} description={t("config.prop.intent.calendarDesc")}>
                <p className="showcase-copy">Campaign and competition pages can enable calendar; other pages can stay table/grid only.</p>
              </PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "textField":
        return (
          <FloatingPanel title={t("config.textField.title")} subtitle={t("config.textField.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { TextField } from "../components";', `export function Example() {
  const [value, setValue] = React.useState(${quote(textFieldConfig.value)});

  return (
    <TextField\n+      ${joinProps([
            renderProp("htmlFor", textFieldConfig.htmlFor),
            renderProp("label", textFieldConfig.label),
            renderProp("name", textFieldConfig.name),
            "value={value}",
            renderProp("placeholder", textFieldConfig.placeholder),
            renderProp("variant", textFieldConfig.variant),
            textFieldConfig.disabled ? renderProp("disabled", true, "boolean") : null,
            textFieldConfig.required ? renderProp("required", true, "boolean") : null,
            textFieldConfig.className ? renderProp("className", textFieldConfig.className) : null,
            textFieldConfig.inputClassName ? renderProp("inputClassName", textFieldConfig.inputClassName) : null,
            `onChange={(event) => setValue(event.target.value)}`,
      ])}\n+    />
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.desc")}><TextField htmlFor="text-label" label={t("config.prop.label")} value={textFieldConfig.label} onChange={(event: InputChangeEvent) => setTextFieldConfig((current) => ({ ...current, label: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.name")} description={t("config.prop.name.inputDesc")}><TextField htmlFor="text-name" label={t("config.prop.name")} value={textFieldConfig.name} onChange={(event: InputChangeEvent) => setTextFieldConfig((current) => ({ ...current, name: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.value")} description={t("config.prop.value.textDesc")}><TextField htmlFor="text-value" label={t("config.prop.value")} value={textFieldConfig.value} onChange={(event: InputChangeEvent) => setTextFieldConfig((current) => ({ ...current, value: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.placeholder")} description={t("config.prop.placeholder.desc")}><TextField htmlFor="text-placeholder" label={t("config.prop.placeholder")} value={textFieldConfig.placeholder} onChange={(event: InputChangeEvent) => setTextFieldConfig((current) => ({ ...current, placeholder: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.variant")} description={t("config.prop.variant.fieldDesc")}><ShowcaseSelectField htmlFor="text-variant" label={t("config.prop.variant")} title="Text field variant" value={textFieldConfig.variant} onChange={(event: SelectChangeEvent) => setTextFieldConfig((current) => ({ ...current, variant: event.target.value as FieldVariant }))}>{renderOptionNodes(fieldVariantOptions)}</ShowcaseSelectField></PropertyEditor>
              <PropertyEditor label={t("config.prop.disabled")} description={t("config.prop.disabled.fieldDesc")}><CheckboxField checked={textFieldConfig.disabled} label={t("config.prop.disabled")} onChange={(event: InputChangeEvent) => setTextFieldConfig((current) => ({ ...current, disabled: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.required")} description={t("config.prop.required.desc")}><CheckboxField checked={textFieldConfig.required} label={t("config.prop.required")} onChange={(event: InputChangeEvent) => setTextFieldConfig((current) => ({ ...current, required: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.wrapperClass")} description={t("config.prop.wrapperClass.desc")}><TextField htmlFor="text-class-name" label={t("config.prop.wrapperClass")} value={textFieldConfig.className} onChange={(event: InputChangeEvent) => setTextFieldConfig((current) => ({ ...current, className: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.inputClass")} description={t("config.prop.inputClass.inputDesc")}><TextField htmlFor="text-input-class-name" label={t("config.prop.inputClass")} value={textFieldConfig.inputClassName} onChange={(event: InputChangeEvent) => setTextFieldConfig((current) => ({ ...current, inputClassName: event.target.value }))} /></PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "selectField":
        return (
          <FloatingPanel title={t("config.selectField.title")} subtitle={t("config.selectField.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { SelectField } from "../components";', `export function Example() {
  const [value, setValue] = React.useState(${quote(selectFieldConfig.value)});

  return (
    ${"<"}SelectField\n      ${joinProps([
            renderProp("htmlFor", selectFieldConfig.htmlFor),
            renderProp("label", selectFieldConfig.label),
            renderProp("name", selectFieldConfig.name),
            renderProp("title", selectFieldConfig.title),
            "value={value}",
            renderProp("variant", selectFieldConfig.variant),
            selectFieldConfig.disabled ? renderProp("disabled", true, "boolean") : null,
            selectFieldConfig.required ? renderProp("required", true, "boolean") : null,
            selectFieldConfig.className ? renderProp("className", selectFieldConfig.className) : null,
            selectFieldConfig.inputClassName ? renderProp("inputClassName", selectFieldConfig.inputClassName) : null,
            `onChange={(event) => setValue(event.target.value)}`,
      ])}\n    >\n${parseOptions(selectFieldConfig.optionsText).map((option) => `      <option value=${quote(option.value)}>${option.label}</option>`).join("\n")}\n    ${"</"}SelectField>
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.desc")}><TextField htmlFor="select-label" label={t("config.prop.label")} value={selectFieldConfig.label} onChange={(event: InputChangeEvent) => setSelectFieldConfig((current) => ({ ...current, label: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.name")} description={t("config.prop.name.selectDesc")}><TextField htmlFor="select-name" label={t("config.prop.name")} value={selectFieldConfig.name} onChange={(event: InputChangeEvent) => setSelectFieldConfig((current) => ({ ...current, name: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.selectedValue")} description={t("config.prop.selectedValue.desc")}><TextField htmlFor="select-value" label={t("config.prop.selectedValue")} value={selectFieldConfig.value} onChange={(event: InputChangeEvent) => setSelectFieldConfig((current) => ({ ...current, value: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.options")} description={t("config.prop.options.desc")}><TextAreaField htmlFor="select-options" label={t("config.prop.options")} rows={5} value={selectFieldConfig.optionsText} onChange={(event: TextAreaChangeEvent) => setSelectFieldConfig((current) => ({ ...current, optionsText: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.variant")} description={t("config.prop.variant.fieldDesc")}><ShowcaseSelectField htmlFor="select-variant" label={t("config.prop.variant")} title="Select field variant" value={selectFieldConfig.variant} onChange={(event: SelectChangeEvent) => setSelectFieldConfig((current) => ({ ...current, variant: event.target.value as FieldVariant }))}>{renderOptionNodes(fieldVariantOptions)}</ShowcaseSelectField></PropertyEditor>
              <PropertyEditor label={t("config.prop.disabled")} description={t("config.prop.disabled.fieldDesc")}><CheckboxField checked={selectFieldConfig.disabled} label={t("config.prop.disabled")} onChange={(event: InputChangeEvent) => setSelectFieldConfig((current) => ({ ...current, disabled: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.required")} description={t("config.prop.required.desc")}><CheckboxField checked={selectFieldConfig.required} label={t("config.prop.required")} onChange={(event: InputChangeEvent) => setSelectFieldConfig((current) => ({ ...current, required: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.wrapperClass")} description={t("config.prop.wrapperClass.desc")}><TextField htmlFor="select-class-name" label={t("config.prop.wrapperClass")} value={selectFieldConfig.className} onChange={(event: InputChangeEvent) => setSelectFieldConfig((current) => ({ ...current, className: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.inputClass")} description={t("config.prop.inputClass.selectDesc")}><TextField htmlFor="select-input-class-name" label={t("config.prop.inputClass")} value={selectFieldConfig.inputClassName} onChange={(event: InputChangeEvent) => setSelectFieldConfig((current) => ({ ...current, inputClassName: event.target.value }))} /></PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "textAreaField":
        return (
          <FloatingPanel title={t("config.textAreaField.title")} subtitle={t("config.textAreaField.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { TextAreaField } from "../components";', `export function Example() {
  const [value, setValue] = React.useState(${quote(textAreaFieldConfig.value)});

  return (
    <TextAreaField\n+      ${joinProps([
            renderProp("htmlFor", textAreaFieldConfig.htmlFor),
            renderProp("label", textAreaFieldConfig.label),
            renderProp("name", textAreaFieldConfig.name),
            "value={value}",
            renderProp("placeholder", textAreaFieldConfig.placeholder),
            renderProp("rows", textAreaFieldConfig.rows, "number"),
            renderProp("variant", textAreaFieldConfig.variant),
            textAreaFieldConfig.disabled ? renderProp("disabled", true, "boolean") : null,
            textAreaFieldConfig.required ? renderProp("required", true, "boolean") : null,
            textAreaFieldConfig.className ? renderProp("className", textAreaFieldConfig.className) : null,
            textAreaFieldConfig.inputClassName ? renderProp("inputClassName", textAreaFieldConfig.inputClassName) : null,
            `onChange={(event) => setValue(event.target.value)}`,
      ])}\n+    />
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.desc")}><TextField htmlFor="textarea-label" label={t("config.prop.label")} value={textAreaFieldConfig.label} onChange={(event: InputChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, label: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.name")} description={t("config.prop.name.textareaDesc")}><TextField htmlFor="textarea-name" label={t("config.prop.name")} value={textAreaFieldConfig.name} onChange={(event: InputChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, name: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.value")} description={t("config.prop.value.textareaDesc")}><TextAreaField htmlFor="textarea-value" label={t("config.prop.value")} rows={4} value={textAreaFieldConfig.value} onChange={(event: TextAreaChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, value: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.placeholder")} description={t("config.prop.placeholder.desc")}><TextField htmlFor="textarea-placeholder" label={t("config.prop.placeholder")} value={textAreaFieldConfig.placeholder} onChange={(event: InputChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, placeholder: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.textareaRows")} description={t("config.prop.textareaRows.desc")}><NumberField htmlFor="textarea-rows" label={t("config.prop.textareaRows")} min={1} value={textAreaFieldConfig.rows} onChange={(event: InputChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, rows: Number(event.target.value) || 1 }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.variant")} description={t("config.prop.variant.fieldDesc")}><ShowcaseSelectField htmlFor="textarea-variant" label={t("config.prop.variant")} title="Textarea variant" value={textAreaFieldConfig.variant} onChange={(event: SelectChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, variant: event.target.value as FieldVariant }))}>{renderOptionNodes(fieldVariantOptions)}</ShowcaseSelectField></PropertyEditor>
              <PropertyEditor label={t("config.prop.disabled")} description={t("config.prop.disabled.fieldDesc")}><CheckboxField checked={textAreaFieldConfig.disabled} label={t("config.prop.disabled")} onChange={(event: InputChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, disabled: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.required")} description={t("config.prop.required.desc")}><CheckboxField checked={textAreaFieldConfig.required} label={t("config.prop.required")} onChange={(event: InputChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, required: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.wrapperClass")} description={t("config.prop.wrapperClass.desc")}><TextField htmlFor="textarea-class-name" label={t("config.prop.wrapperClass")} value={textAreaFieldConfig.className} onChange={(event: InputChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, className: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.inputClass")} description={t("config.prop.inputClass.textareaDesc")}><TextField htmlFor="textarea-input-class-name" label={t("config.prop.inputClass")} value={textAreaFieldConfig.inputClassName} onChange={(event: InputChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, inputClassName: event.target.value }))} /></PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "numberField":
        return (
          <FloatingPanel title={t("config.numberField.title")} subtitle={t("config.numberField.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { NumberField } from "../components";', `export function Example() {
  const [value, setValue] = React.useState(${quote(numberFieldConfig.value)});

  return (
    <NumberField\n+      ${joinProps([
            renderProp("htmlFor", numberFieldConfig.htmlFor),
            renderProp("label", numberFieldConfig.label),
            renderProp("name", numberFieldConfig.name),
            "value={value}",
            renderProp("placeholder", numberFieldConfig.placeholder),
            renderProp("min", numberFieldConfig.min),
            renderProp("max", numberFieldConfig.max),
            renderProp("step", numberFieldConfig.step),
            renderProp("variant", numberFieldConfig.variant),
            numberFieldConfig.disabled ? renderProp("disabled", true, "boolean") : null,
            numberFieldConfig.required ? renderProp("required", true, "boolean") : null,
            numberFieldConfig.className ? renderProp("className", numberFieldConfig.className) : null,
            numberFieldConfig.inputClassName ? renderProp("inputClassName", numberFieldConfig.inputClassName) : null,
            `onChange={(event) => setValue(event.target.value)}`,
      ])}\n+    />
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.desc")}><TextField htmlFor="number-label" label={t("config.prop.label")} value={numberFieldConfig.label} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, label: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.name")} description={t("config.prop.name.inputDesc")}><TextField htmlFor="number-name" label={t("config.prop.name")} value={numberFieldConfig.name} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, name: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.value")} description={t("config.prop.value.numberDesc")}><TextField htmlFor="number-value" label={t("config.prop.value")} value={numberFieldConfig.value} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, value: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.placeholder")} description={t("config.prop.placeholder.desc")}><TextField htmlFor="number-placeholder" label={t("config.prop.placeholder")} value={numberFieldConfig.placeholder} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, placeholder: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.min")} description={t("config.prop.min.desc")}><TextField htmlFor="number-min" label={t("config.prop.min")} value={numberFieldConfig.min} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, min: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.max")} description={t("config.prop.max.desc")}><TextField htmlFor="number-max" label={t("config.prop.max")} value={numberFieldConfig.max} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, max: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.step")} description={t("config.prop.step.desc")}><TextField htmlFor="number-step" label={t("config.prop.step")} value={numberFieldConfig.step} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, step: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.variant")} description={t("config.prop.variant.fieldDesc")}><ShowcaseSelectField htmlFor="number-variant" label={t("config.prop.variant")} title="Number field variant" value={numberFieldConfig.variant} onChange={(event: SelectChangeEvent) => setNumberFieldConfig((current) => ({ ...current, variant: event.target.value as FieldVariant }))}>{renderOptionNodes(fieldVariantOptions)}</ShowcaseSelectField></PropertyEditor>
              <PropertyEditor label={t("config.prop.disabled")} description={t("config.prop.disabled.fieldDesc")}><CheckboxField checked={numberFieldConfig.disabled} label={t("config.prop.disabled")} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, disabled: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.required")} description={t("config.prop.required.desc")}><CheckboxField checked={numberFieldConfig.required} label={t("config.prop.required")} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, required: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.wrapperClass")} description={t("config.prop.wrapperClass.desc")}><TextField htmlFor="number-class-name" label={t("config.prop.wrapperClass")} value={numberFieldConfig.className} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, className: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.inputClass")} description={t("config.prop.inputClass.inputDesc")}><TextField htmlFor="number-input-class-name" label={t("config.prop.inputClass")} value={numberFieldConfig.inputClassName} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, inputClassName: event.target.value }))} /></PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "currencyField":
        return (
          <FloatingPanel title={t("config.currencyField.title")} subtitle={t("config.currencyField.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { CurrencyField } from "../components";', `export function Example() {
  const [value, setValue] = React.useState(${quote(currencyFieldConfig.value)});

  return (
    <CurrencyField\n+      ${joinProps([
            renderProp("htmlFor", currencyFieldConfig.htmlFor),
            renderProp("label", currencyFieldConfig.label),
            renderProp("name", currencyFieldConfig.name),
            "value={value}",
            renderProp("placeholder", currencyFieldConfig.placeholder),
            renderProp("prefix", currencyFieldConfig.prefix),
            renderProp("min", currencyFieldConfig.min),
            renderProp("max", currencyFieldConfig.max),
            renderProp("step", currencyFieldConfig.step),
            renderProp("variant", currencyFieldConfig.variant),
            currencyFieldConfig.disabled ? renderProp("disabled", true, "boolean") : null,
            currencyFieldConfig.required ? renderProp("required", true, "boolean") : null,
            currencyFieldConfig.className ? renderProp("className", currencyFieldConfig.className) : null,
            currencyFieldConfig.inputClassName ? renderProp("inputClassName", currencyFieldConfig.inputClassName) : null,
            `onChange={(event) => setValue(event.target.value)}`,
      ])}\n+    />
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.desc")}><TextField htmlFor="currency-label" label={t("config.prop.label")} value={currencyFieldConfig.label} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, label: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.name")} description={t("config.prop.name.inputDesc")}><TextField htmlFor="currency-name" label={t("config.prop.name")} value={currencyFieldConfig.name} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, name: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.value")} description={t("config.prop.value.numberDesc")}><TextField htmlFor="currency-value" label={t("config.prop.value")} value={currencyFieldConfig.value} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, value: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.placeholder")} description={t("config.prop.placeholder.desc")}><TextField htmlFor="currency-placeholder" label={t("config.prop.placeholder")} value={currencyFieldConfig.placeholder} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, placeholder: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.prefix")} description={t("config.prop.prefix.desc")}><TextField htmlFor="currency-prefix" label={t("config.prop.prefix")} value={currencyFieldConfig.prefix} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, prefix: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.min")} description={t("config.prop.min.desc")}><TextField htmlFor="currency-min" label={t("config.prop.min")} value={currencyFieldConfig.min} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, min: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.max")} description={t("config.prop.max.desc")}><TextField htmlFor="currency-max" label={t("config.prop.max")} value={currencyFieldConfig.max} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, max: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.step")} description={t("config.prop.step.desc")}><TextField htmlFor="currency-step" label={t("config.prop.step")} value={currencyFieldConfig.step} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, step: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.variant")} description={t("config.prop.variant.fieldDesc")}><ShowcaseSelectField htmlFor="currency-variant" label={t("config.prop.variant")} title="Currency field variant" value={currencyFieldConfig.variant} onChange={(event: SelectChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, variant: event.target.value as FieldVariant }))}>{renderOptionNodes(fieldVariantOptions)}</ShowcaseSelectField></PropertyEditor>
              <PropertyEditor label={t("config.prop.disabled")} description={t("config.prop.disabled.fieldDesc")}><CheckboxField checked={currencyFieldConfig.disabled} label={t("config.prop.disabled")} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, disabled: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.required")} description={t("config.prop.required.desc")}><CheckboxField checked={currencyFieldConfig.required} label={t("config.prop.required")} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, required: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.wrapperClass")} description={t("config.prop.wrapperClass.desc")}><TextField htmlFor="currency-class-name" label={t("config.prop.wrapperClass")} value={currencyFieldConfig.className} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, className: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.inputClass")} description={t("config.prop.inputClass.inputDesc")}><TextField htmlFor="currency-input-class-name" label={t("config.prop.inputClass")} value={currencyFieldConfig.inputClassName} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, inputClassName: event.target.value }))} /></PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "dateField":
        return (
          <FloatingPanel title={t("config.dateField.title")} subtitle={t("config.dateField.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { DateField } from "../components";', `export function Example() {
  const [value, setValue] = React.useState(${quote(dateFieldConfig.value)});

  return (
    <DateField\n+      ${joinProps([
            renderProp("htmlFor", dateFieldConfig.htmlFor),
            renderProp("label", dateFieldConfig.label),
            renderProp("name", dateFieldConfig.name),
            "value={value}",
            renderProp("min", dateFieldConfig.min),
            renderProp("max", dateFieldConfig.max),
            renderProp("variant", dateFieldConfig.variant),
            dateFieldConfig.disabled ? renderProp("disabled", true, "boolean") : null,
            dateFieldConfig.required ? renderProp("required", true, "boolean") : null,
            dateFieldConfig.className ? renderProp("className", dateFieldConfig.className) : null,
            dateFieldConfig.inputClassName ? renderProp("inputClassName", dateFieldConfig.inputClassName) : null,
            `onChange={(event) => setValue(event.target.value)}`,
      ])}\n+    />
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.desc")}><TextField htmlFor="date-label" label={t("config.prop.label")} value={dateFieldConfig.label} onChange={(event: InputChangeEvent) => setDateFieldConfig((current) => ({ ...current, label: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.name")} description={t("config.prop.name.inputDesc")}><TextField htmlFor="date-name" label={t("config.prop.name")} value={dateFieldConfig.name} onChange={(event: InputChangeEvent) => setDateFieldConfig((current) => ({ ...current, name: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.value")} description={t("config.prop.value.dateDesc")}><TextField htmlFor="date-value" label={t("config.prop.value")} value={dateFieldConfig.value} onChange={(event: InputChangeEvent) => setDateFieldConfig((current) => ({ ...current, value: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.min")} description={t("config.prop.min.desc")}><TextField htmlFor="date-min" label={t("config.prop.min")} value={dateFieldConfig.min} onChange={(event: InputChangeEvent) => setDateFieldConfig((current) => ({ ...current, min: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.max")} description={t("config.prop.max.desc")}><TextField htmlFor="date-max" label={t("config.prop.max")} value={dateFieldConfig.max} onChange={(event: InputChangeEvent) => setDateFieldConfig((current) => ({ ...current, max: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.variant")} description={t("config.prop.variant.fieldDesc")}><ShowcaseSelectField htmlFor="date-variant" label={t("config.prop.variant")} title="Date field variant" value={dateFieldConfig.variant} onChange={(event: SelectChangeEvent) => setDateFieldConfig((current) => ({ ...current, variant: event.target.value as FieldVariant }))}>{renderOptionNodes(fieldVariantOptions)}</ShowcaseSelectField></PropertyEditor>
              <PropertyEditor label={t("config.prop.disabled")} description={t("config.prop.disabled.fieldDesc")}><CheckboxField checked={dateFieldConfig.disabled} label={t("config.prop.disabled")} onChange={(event: InputChangeEvent) => setDateFieldConfig((current) => ({ ...current, disabled: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.required")} description={t("config.prop.required.desc")}><CheckboxField checked={dateFieldConfig.required} label={t("config.prop.required")} onChange={(event: InputChangeEvent) => setDateFieldConfig((current) => ({ ...current, required: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.wrapperClass")} description={t("config.prop.wrapperClass.desc")}><TextField htmlFor="date-class-name" label={t("config.prop.wrapperClass")} value={dateFieldConfig.className} onChange={(event: InputChangeEvent) => setDateFieldConfig((current) => ({ ...current, className: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.inputClass")} description={t("config.prop.inputClass.inputDesc")}><TextField htmlFor="date-input-class-name" label={t("config.prop.inputClass")} value={dateFieldConfig.inputClassName} onChange={(event: InputChangeEvent) => setDateFieldConfig((current) => ({ ...current, inputClassName: event.target.value }))} /></PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "timeField":
        return (
          <FloatingPanel title={t("config.timeField.title")} subtitle={t("config.timeField.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { TimeField } from "../components";', `export function Example() {
  const [value, setValue] = React.useState(${quote(timeFieldConfig.value)});

  return (
    <TimeField\n+      ${joinProps([
            renderProp("htmlFor", timeFieldConfig.htmlFor),
            renderProp("label", timeFieldConfig.label),
            renderProp("name", timeFieldConfig.name),
            "value={value}",
            renderProp("min", timeFieldConfig.min),
            renderProp("max", timeFieldConfig.max),
            renderProp("variant", timeFieldConfig.variant),
            timeFieldConfig.disabled ? renderProp("disabled", true, "boolean") : null,
            timeFieldConfig.required ? renderProp("required", true, "boolean") : null,
            timeFieldConfig.className ? renderProp("className", timeFieldConfig.className) : null,
            timeFieldConfig.inputClassName ? renderProp("inputClassName", timeFieldConfig.inputClassName) : null,
            `onChange={(event) => setValue(event.target.value)}`,
      ])}\n+    />
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.desc")}><TextField htmlFor="time-label" label={t("config.prop.label")} value={timeFieldConfig.label} onChange={(event: InputChangeEvent) => setTimeFieldConfig((current) => ({ ...current, label: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.name")} description={t("config.prop.name.inputDesc")}><TextField htmlFor="time-name" label={t("config.prop.name")} value={timeFieldConfig.name} onChange={(event: InputChangeEvent) => setTimeFieldConfig((current) => ({ ...current, name: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.value")} description={t("config.prop.value.timeDesc")}><TextField htmlFor="time-value" label={t("config.prop.value")} value={timeFieldConfig.value} onChange={(event: InputChangeEvent) => setTimeFieldConfig((current) => ({ ...current, value: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.min")} description={t("config.prop.min.desc")}><TextField htmlFor="time-min" label={t("config.prop.min")} value={timeFieldConfig.min} onChange={(event: InputChangeEvent) => setTimeFieldConfig((current) => ({ ...current, min: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.max")} description={t("config.prop.max.desc")}><TextField htmlFor="time-max" label={t("config.prop.max")} value={timeFieldConfig.max} onChange={(event: InputChangeEvent) => setTimeFieldConfig((current) => ({ ...current, max: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.variant")} description={t("config.prop.variant.fieldDesc")}><ShowcaseSelectField htmlFor="time-variant" label={t("config.prop.variant")} title="Time field variant" value={timeFieldConfig.variant} onChange={(event: SelectChangeEvent) => setTimeFieldConfig((current) => ({ ...current, variant: event.target.value as FieldVariant }))}>{renderOptionNodes(fieldVariantOptions)}</ShowcaseSelectField></PropertyEditor>
              <PropertyEditor label={t("config.prop.disabled")} description={t("config.prop.disabled.fieldDesc")}><CheckboxField checked={timeFieldConfig.disabled} label={t("config.prop.disabled")} onChange={(event: InputChangeEvent) => setTimeFieldConfig((current) => ({ ...current, disabled: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.required")} description={t("config.prop.required.desc")}><CheckboxField checked={timeFieldConfig.required} label={t("config.prop.required")} onChange={(event: InputChangeEvent) => setTimeFieldConfig((current) => ({ ...current, required: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.wrapperClass")} description={t("config.prop.wrapperClass.desc")}><TextField htmlFor="time-class-name" label={t("config.prop.wrapperClass")} value={timeFieldConfig.className} onChange={(event: InputChangeEvent) => setTimeFieldConfig((current) => ({ ...current, className: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.inputClass")} description={t("config.prop.inputClass.inputDesc")}><TextField htmlFor="time-input-class-name" label={t("config.prop.inputClass")} value={timeFieldConfig.inputClassName} onChange={(event: InputChangeEvent) => setTimeFieldConfig((current) => ({ ...current, inputClassName: event.target.value }))} /></PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "dateTimeField":
        return (
          <FloatingPanel title={t("config.dateTimeField.title")} subtitle={t("config.dateTimeField.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { DateTimeField } from "../components";', `export function Example() {
  const [value, setValue] = React.useState(${quote(dateTimeFieldConfig.value)});

  return (
    <DateTimeField\n+      ${joinProps([
            renderProp("htmlFor", dateTimeFieldConfig.htmlFor),
            renderProp("label", dateTimeFieldConfig.label),
            renderProp("name", dateTimeFieldConfig.name),
            "value={value}",
            renderProp("min", dateTimeFieldConfig.min),
            renderProp("max", dateTimeFieldConfig.max),
            renderProp("variant", dateTimeFieldConfig.variant),
            dateTimeFieldConfig.disabled ? renderProp("disabled", true, "boolean") : null,
            dateTimeFieldConfig.required ? renderProp("required", true, "boolean") : null,
            dateTimeFieldConfig.className ? renderProp("className", dateTimeFieldConfig.className) : null,
            dateTimeFieldConfig.inputClassName ? renderProp("inputClassName", dateTimeFieldConfig.inputClassName) : null,
            `onChange={(event) => setValue(event.target.value)}`,
      ])}\n+    />
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.desc")}><TextField htmlFor="datetime-label" label={t("config.prop.label")} value={dateTimeFieldConfig.label} onChange={(event: InputChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, label: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.name")} description={t("config.prop.name.inputDesc")}><TextField htmlFor="datetime-name" label={t("config.prop.name")} value={dateTimeFieldConfig.name} onChange={(event: InputChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, name: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.value")} description={t("config.prop.value.datetimeDesc")}><TextField htmlFor="datetime-value" label={t("config.prop.value")} value={dateTimeFieldConfig.value} onChange={(event: InputChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, value: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.min")} description={t("config.prop.min.desc")}><TextField htmlFor="datetime-min" label={t("config.prop.min")} value={dateTimeFieldConfig.min} onChange={(event: InputChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, min: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.max")} description={t("config.prop.max.desc")}><TextField htmlFor="datetime-max" label={t("config.prop.max")} value={dateTimeFieldConfig.max} onChange={(event: InputChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, max: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.variant")} description={t("config.prop.variant.fieldDesc")}><ShowcaseSelectField htmlFor="datetime-variant" label={t("config.prop.variant")} title="Date time field variant" value={dateTimeFieldConfig.variant} onChange={(event: SelectChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, variant: event.target.value as FieldVariant }))}>{renderOptionNodes(fieldVariantOptions)}</ShowcaseSelectField></PropertyEditor>
              <PropertyEditor label={t("config.prop.disabled")} description={t("config.prop.disabled.fieldDesc")}><CheckboxField checked={dateTimeFieldConfig.disabled} label={t("config.prop.disabled")} onChange={(event: InputChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, disabled: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.required")} description={t("config.prop.required.desc")}><CheckboxField checked={dateTimeFieldConfig.required} label={t("config.prop.required")} onChange={(event: InputChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, required: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.wrapperClass")} description={t("config.prop.wrapperClass.desc")}><TextField htmlFor="datetime-class-name" label={t("config.prop.wrapperClass")} value={dateTimeFieldConfig.className} onChange={(event: InputChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, className: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.inputClass")} description={t("config.prop.inputClass.inputDesc")}><TextField htmlFor="datetime-input-class-name" label={t("config.prop.inputClass")} value={dateTimeFieldConfig.inputClassName} onChange={(event: InputChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, inputClassName: event.target.value }))} /></PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "checkboxField":
        return (
          <FloatingPanel title={t("config.checkboxField.title")} subtitle={t("config.checkboxField.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { CheckboxField } from "../components";', `export function Example() {
  const [checked, setChecked] = React.useState(${checkboxFieldConfig.checked ? "true" : "false"});

  return (
    <CheckboxField\n+      ${joinProps([
            renderProp("label", checkboxFieldConfig.label),
            renderProp("name", checkboxFieldConfig.name),
            "checked={checked}",
            checkboxFieldConfig.disabled ? renderProp("disabled", true, "boolean") : null,
            `onChange={(event) => setChecked(event.target.checked)}`,
      ])}\n+    />
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.label")} description={t("config.prop.label.desc")}><TextField htmlFor="checkbox-label" label={t("config.prop.label")} value={checkboxFieldConfig.label} onChange={(event: InputChangeEvent) => setCheckboxFieldConfig((current) => ({ ...current, label: event.target.value }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.checked")} description={t("config.prop.checked.desc")}><CheckboxField checked={checkboxFieldConfig.checked} label={t("config.prop.checked")} onChange={(event: InputChangeEvent) => setCheckboxFieldConfig((current) => ({ ...current, checked: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.disabled")} description={t("config.prop.disabled.checkboxDesc")}><CheckboxField checked={checkboxFieldConfig.disabled} label={t("config.prop.disabled")} onChange={(event: InputChangeEvent) => setCheckboxFieldConfig((current) => ({ ...current, disabled: event.target.checked }))} /></PropertyEditor>
              <PropertyEditor label={t("config.prop.name")} description={t("config.prop.name.checkboxDesc")}><TextField htmlFor="checkbox-name" label={t("config.prop.name")} value={checkboxFieldConfig.name} onChange={(event: InputChangeEvent) => setCheckboxFieldConfig((current) => ({ ...current, name: event.target.value }))} /></PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "dataTable":
        return (
          <FloatingPanel title={t("config.dataTable.title")} subtitle={t("config.dataTable.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { DataTable } from "../components";', `export function Example() {
  return (
    <DataTable headers={[${tableHeaders.map((header) => quote(header)).join(", ")}]}>\n${tableRows.map((row) => `      <tr>\n${row.map((cell) => `        <td>${cell}</td>`).join("\n")}\n      </tr>`).join("\n")}
    </DataTable>
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.tableHeaders")} description={t("config.prop.tableHeaders.desc")}>
                <TextField htmlFor="table-headers" label={t("config.prop.tableHeaders")} value={dataTableConfig.headersText} onChange={(event: InputChangeEvent) => setDataTableConfig((current) => ({ ...current, headersText: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.tableRows")} description={t("config.prop.tableRows.desc")}>
                <TextAreaField htmlFor="table-rows" label={t("config.prop.tableRows")} rows={6} value={dataTableConfig.rowsText} onChange={(event: TextAreaChangeEvent) => setDataTableConfig((current) => ({ ...current, rowsText: event.target.value }))} />
              </PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "emptyState":
        return (
          <FloatingPanel title={t("config.emptyState.title")} subtitle={t("config.emptyState.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { EmptyState } from "../components";', `export function Example() {
  return (
    <EmptyState\n+      ${joinProps([
            renderProp("title", emptyStateConfig.title),
            renderProp("detail", emptyStateConfig.detail),
            renderProp("as", emptyStateConfig.as),
            renderProp("framed", emptyStateConfig.framed, "boolean"),
            emptyStateConfig.className ? renderProp("className", emptyStateConfig.className) : null,
      ])}\n+    />
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.title")} description={t("config.prop.title.emptyDesc")}>
                <TextField htmlFor="empty-title" label={t("config.prop.title")} value={emptyStateConfig.title} onChange={(event: InputChangeEvent) => setEmptyStateConfig((current) => ({ ...current, title: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.detail")} description={t("config.prop.detail.emptyDesc")}>
                <TextAreaField htmlFor="empty-detail" label={t("config.prop.detail")} rows={4} value={emptyStateConfig.detail} onChange={(event: TextAreaChangeEvent) => setEmptyStateConfig((current) => ({ ...current, detail: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.wrapper")} description={t("config.prop.wrapper.desc")}>
                <ShowcaseSelectField htmlFor="empty-as" label={t("config.prop.wrapper")} title="Empty state wrapper element" value={emptyStateConfig.as} onChange={(event: SelectChangeEvent) => setEmptyStateConfig((current) => ({ ...current, as: event.target.value as typeof current.as }))}>
                  {renderOptionNodes(emptyStateWrapperOptions)}
                </ShowcaseSelectField>
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.framed")} description={t("config.prop.framed.desc")}>
                <CheckboxField checked={emptyStateConfig.framed} label={t("config.prop.framed")} onChange={(event: InputChangeEvent) => setEmptyStateConfig((current) => ({ ...current, framed: event.target.checked }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.customClass")} description={t("config.prop.customClass.emptyDesc")}>
                <TextField htmlFor="empty-class-name" label={t("config.prop.customClass")} value={emptyStateConfig.className} onChange={(event: InputChangeEvent) => setEmptyStateConfig((current) => ({ ...current, className: event.target.value }))} />
              </PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "modalDialog":
        return (
          <FloatingPanel title={t("config.modalDialog.title")} subtitle={t("config.modalDialog.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { ModalDialog, Button } from "../components";', `export function Example() {
  return (
    <ModalDialog\n+      ${joinProps([
            renderProp("title", modalConfig.title),
            renderProp("subtitle", modalConfig.subtitle),
            renderProp("showCloseButton", modalConfig.showCloseButton, "boolean"),
            `onClose={() => setIsOpen(false)}`,
            `footer={<Button>${modalConfig.footerLabel}</Button>}`,
      ])}\n+    >\n+      <p>${modalConfig.body}</p>\n+    </ModalDialog>
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.title")} description={t("config.prop.title.modalDesc")}>
                <TextField htmlFor="modal-title" label={t("config.prop.title")} value={modalConfig.title} onChange={(event: InputChangeEvent) => setModalConfig((current) => ({ ...current, title: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.subtitle")} description={t("config.prop.subtitle.modalDesc")}>
                <TextField htmlFor="modal-subtitle" label={t("config.prop.subtitle")} value={modalConfig.subtitle} onChange={(event: InputChangeEvent) => setModalConfig((current) => ({ ...current, subtitle: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.body")} description={t("config.prop.body.desc")}>
                <TextAreaField htmlFor="modal-body" label={t("config.prop.body")} rows={5} value={modalConfig.body} onChange={(event: TextAreaChangeEvent) => setModalConfig((current) => ({ ...current, body: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.footerButtonLabel")} description={t("config.prop.footerButtonLabel.desc")}>
                <TextField htmlFor="modal-footer-label" label={t("config.prop.footerButtonLabel")} value={modalConfig.footerLabel} onChange={(event: InputChangeEvent) => setModalConfig((current) => ({ ...current, footerLabel: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.showCloseButton")} description={t("config.prop.showCloseButton.desc")}>
                <CheckboxField checked={modalConfig.showCloseButton} label={t("config.prop.showCloseButton")} onChange={(event: InputChangeEvent) => setModalConfig((current) => ({ ...current, showCloseButton: event.target.checked }))} />
              </PropertyEditor>
            </div>
          </FloatingPanel>
        );
      case "popupForm":
        return (
          <FloatingPanel title={t("config.popupForm.title")} subtitle={t("config.popupForm.subtitle")} onClose={closeConfigModal} footer={<Button onClick={closeConfigModal}>{t("config.done")}</Button>} codePreview={buildComponentExample('import { PopupForm, Button, TextField } from "../components";', `export function Example() {
  return (
    <PopupForm\n+      ${joinProps([
            renderProp("title", popupFormConfig.editTitle),
            renderProp("subtitle", popupFormConfig.editSubtitle),
            renderProp("draggable", popupFormConfig.draggable, "boolean"),
            renderProp("closeOnOverlayClick", popupFormConfig.closeOnOverlayClick, "boolean"),
            `onClose={() => setOpen(false)}`,
            `onSubmit={(event) => { event.preventDefault(); setOpen(false); }}`,
            `footer={<><Button type="submit">Save changes</Button><Button type="button" variant="secondary">Cancel</Button></>}`,
      ])}\n+    >\n+      <TextField htmlFor="name" label="Name" value={draft.name} onChange={...} />\n+    </PopupForm>
  );
}`)}>
            <div className="showcase-property-grid">
              <PropertyEditor label={t("config.prop.createTitle")} description={t("config.prop.createTitle.desc")}>
                <TextField htmlFor="popup-create-title" label={t("config.prop.createTitle")} value={popupFormConfig.createTitle} onChange={(event: InputChangeEvent) => setPopupFormConfig((current) => ({ ...current, createTitle: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.createSubtitle")} description={t("config.prop.createSubtitle.desc")}>
                <TextField htmlFor="popup-create-subtitle" label={t("config.prop.createSubtitle")} value={popupFormConfig.createSubtitle} onChange={(event: InputChangeEvent) => setPopupFormConfig((current) => ({ ...current, createSubtitle: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.editTitle")} description={t("config.prop.editTitle.desc")}>
                <TextField htmlFor="popup-edit-title" label={t("config.prop.editTitle")} value={popupFormConfig.editTitle} onChange={(event: InputChangeEvent) => setPopupFormConfig((current) => ({ ...current, editTitle: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.editSubtitle")} description={t("config.prop.editSubtitle.desc")}>
                <TextField htmlFor="popup-edit-subtitle" label={t("config.prop.editSubtitle")} value={popupFormConfig.editSubtitle} onChange={(event: InputChangeEvent) => setPopupFormConfig((current) => ({ ...current, editSubtitle: event.target.value }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.draggable")} description={t("config.prop.draggable.desc")}>
                <CheckboxField checked={popupFormConfig.draggable} label={t("config.prop.draggable")} onChange={(event: InputChangeEvent) => setPopupFormConfig((current) => ({ ...current, draggable: event.target.checked }))} />
              </PropertyEditor>
              <PropertyEditor label={t("config.prop.closeOnOverlayClick")} description={t("config.prop.closeOnOverlayClick.desc")}>
                <CheckboxField checked={popupFormConfig.closeOnOverlayClick} label={t("config.prop.closeOnOverlayClick")} onChange={(event: InputChangeEvent) => setPopupFormConfig((current) => ({ ...current, closeOnOverlayClick: event.target.checked }))} />
              </PropertyEditor>
            </div>
          </FloatingPanel>
        );
      default:
        return null;
    }
  }

  return (
    <div className="showcase-page">
      <PageHero
        eyebrow={t("overview.eyebrow")}
        title={t("overview.title")}
        description={t("overview.description")}
        actions={
          <div className="showcase-action-row">
            <Button variant="primary">{t("overview.primaryAction")}</Button>
            <Button variant="secondary">{t("overview.secondaryAction")}</Button>
          </div>
        }
      />

      <LocaleFormatPreview />

      <div className="showcase-grid">
        <DemoCard title={t("demo.button.title")} description={t("demo.button.description")} onConfigure={() => setActiveConfig("button")}>
          <div className="showcase-action-row">
            <Button className={buttonConfig.className} disabled={buttonConfig.disabled} type={buttonConfig.type} variant={buttonConfig.variant}>
              {buttonConfig.label}
            </Button>
          </div>
        </DemoCard>

        <DemoCard title={t("demo.statusBadge.title")} description={t("demo.statusBadge.description")} onConfigure={() => setActiveConfig("statusBadge")}>
          <StatusBadge status={statusBadgeConfig.status} />
        </DemoCard>

        <DemoCard title={t("demo.statusMessage.title")} description={t("demo.statusMessage.description")} onConfigure={() => setActiveConfig("statusMessage")}>
          <StatusMessage className={statusMessageConfig.className} title={statusMessageConfig.title} detail={statusMessageConfig.detail} tone={statusMessageConfig.tone} />
        </DemoCard>
      </div>

      <PanelSection eyebrow={t("section.metrics.eyebrow")} title={t("section.metrics.title")} meta={t("section.metrics.meta")} compact actions={<ConfigTrigger onClick={() => setActiveConfig("statsGrid")} />}>
        <StatsGrid items={statsItems} />
      </PanelSection>

      <PanelSection eyebrow={t("section.forms.eyebrow")} title={t("section.forms.title")} meta={t("section.forms.meta")} compact>
        <div className="showcase-control-grid">
          <DemoCard title={t("demo.textField.title")} description={t("demo.textField.description")} onConfigure={() => setActiveConfig("textField")}>
            <TextField {...textFieldConfig} onChange={(event: InputChangeEvent) => setTextFieldConfig((current) => ({ ...current, value: event.target.value }))} />
          </DemoCard>
          <DemoCard title={t("demo.selectField.title")} description={t("demo.selectField.description")} onConfigure={() => setActiveConfig("selectField")}>
            <ShowcaseSelectField
              {...selectFieldProps}
              onChange={(event: SelectChangeEvent) =>
                setSelectFieldConfig((current) => ({ ...current, value: event.target.value }))
              }
            >
              {renderOptionNodes(selectOptions)}
            </ShowcaseSelectField>
          </DemoCard>
          <DemoCard title={t("demo.textAreaField.title")} description={t("demo.textAreaField.description")} onConfigure={() => setActiveConfig("textAreaField")}>
            <TextAreaField {...textAreaFieldConfig} onChange={(event: TextAreaChangeEvent) => setTextAreaFieldConfig((current) => ({ ...current, value: event.target.value }))} />
          </DemoCard>
          <DemoCard title={t("demo.numberField.title")} description={t("demo.numberField.description")} onConfigure={() => setActiveConfig("numberField")}>
            <NumberField {...numberFieldConfig} onChange={(event: InputChangeEvent) => setNumberFieldConfig((current) => ({ ...current, value: event.target.value }))} />
          </DemoCard>
          <DemoCard title={t("demo.currencyField.title")} description={t("demo.currencyField.description")} onConfigure={() => setActiveConfig("currencyField")}>
            <CurrencyField {...currencyFieldConfig} onChange={(event: InputChangeEvent) => setCurrencyFieldConfig((current) => ({ ...current, value: event.target.value }))} />
          </DemoCard>
          <DemoCard title={t("demo.dateField.title")} description={t("demo.dateField.description")} onConfigure={() => setActiveConfig("dateField")}>
            <DateField {...dateFieldConfig} onChange={(event: InputChangeEvent) => setDateFieldConfig((current) => ({ ...current, value: event.target.value }))} />
          </DemoCard>
          <DemoCard title={t("demo.timeField.title")} description={t("demo.timeField.description")} onConfigure={() => setActiveConfig("timeField")}>
            <TimeField {...timeFieldConfig} onChange={(event: InputChangeEvent) => setTimeFieldConfig((current) => ({ ...current, value: event.target.value }))} />
          </DemoCard>
          <DemoCard title={t("demo.dateTimeField.title")} description={t("demo.dateTimeField.description")} onConfigure={() => setActiveConfig("dateTimeField")}>
            <DateTimeField {...dateTimeFieldConfig} onChange={(event: InputChangeEvent) => setDateTimeFieldConfig((current) => ({ ...current, value: event.target.value }))} />
          </DemoCard>
          <DemoCard title={t("demo.checkboxField.title")} description={t("demo.checkboxField.description")} onConfigure={() => setActiveConfig("checkboxField")}>
            <CheckboxField {...checkboxFieldConfig} onChange={(event: InputChangeEvent) => setCheckboxFieldConfig((current) => ({ ...current, checked: event.target.checked }))} />
          </DemoCard>
        </div>
      </PanelSection>

      <PanelSection eyebrow={t("section.browse.eyebrow")} title={t("section.browse.title")} meta={t("section.browse.meta")} compact>
        <div className="showcase-browse-variants">
          <Card className="showcase-demo-card showcase-browse-card">
            <div className="showcase-demo-header">
              <div>
                <h3>{t("browse.default.title")}</h3>
                <p>{t("browse.default.description")}</p>
              </div>
              <ConfigTrigger onClick={() => setActiveConfig("browseDefault")} />
            </div>
            <div className="showcase-demo-preview showcase-browse-surface">
              <BrowseListControls
                heading={t("browse.default.heading")}
                viewMode={defaultBrowseView}
                onViewModeChange={setDefaultBrowseView}
                searchValue={defaultSearchValue}
                searchPlaceholder={t("browse.default.search")}
                onSearchChange={setDefaultSearchValue}
                onExportToExcel={exportDefaultBrowseRows}
                customControls={[
                  <Button
                    key="add-competition"
                    onClick={() =>
                      setDefaultBrowseRows((current) => [
                        ...current,
                        {
                          name: `New Competition ${current.length + 1}`,
                          status: "draft",
                          owner: "You",
                        },
                      ])
                    }
                  >
                    {t("browse.default.add")}
                  </Button>,
                ]}
              />
              <div className="showcase-browse-meta">{t("browse.default.sample", { visible: defaultSortedRows.length, total: defaultBrowseRows.length })}{defaultBrowseSort ? ` · sort=${defaultBrowseSort.columnId}:${defaultBrowseSort.direction}` : ""}</div>
              {defaultBrowseView === "table" ? (
                <div className="browse-table-wrap">
                  <DataTable
                    shellClassName="browse-table-shell"
                    className="browse-table"
                    headers={[
                      { id: "name", header: t("browse.col.name"), sortable: true },
                      { id: "status", header: t("browse.col.status"), sortable: true },
                      { id: "owner", header: t("browse.col.owner"), sortable: true },
                    ]}
                    sort={defaultBrowseSort}
                    onSortChange={setDefaultBrowseSort}
                  >
                    {defaultSortedRows.map((row) => (
                      <tr key={row.name}>
                        <td>
                          <div className="browse-table-primary">{row.name}</div>
                        </td>
                        <td>{t(`browse.filter.${row.status}`)}</td>
                        <td>{row.owner}</td>
                      </tr>
                    ))}
                  </DataTable>
                </div>
              ) : (
                <div className="showcase-browse-grid-preview">
                  {defaultSortedRows.map((row) => (
                    <div key={`${row.name}-grid`} className="showcase-browse-tile">
                      <strong>{row.name}</strong>
                      <span>{t(`browse.filter.${row.status}`)}</span>
                      <span>{row.owner}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          <Card className="showcase-demo-card showcase-browse-card">
            <div className="showcase-demo-header">
              <div>
                <h3>{t("browse.filters.title")}</h3>
                <p>{t("browse.filters.description")}</p>
              </div>
              <ConfigTrigger onClick={() => setActiveConfig("browseFilters")} />
            </div>
            <div className="showcase-demo-preview showcase-browse-surface">
              <BrowseListControls
                heading={t("browse.filters.heading")}
                viewMode={opsBrowseView}
                onViewModeChange={setOpsBrowseView}
                searchValue={opsSearchValue}
                searchPlaceholder={t("browse.filters.search")}
                onSearchChange={setOpsSearchValue}
                onExportToExcel={exportOpsBrowseRows}
                exportLabel={t("browse.filters.export")}
                filters={[
                  {
                    id: "showcase-status-filter",
                    label: t("browse.filter.status"),
                    value: opsStatusFilter,
                    onChange: setOpsStatusFilter,
                    options: [
                      { value: "", label: t("browse.filter.allStatuses") },
                      { value: "pending", label: t("browse.filter.pending") },
                      { value: "notified", label: t("browse.filter.notified") },
                      { value: "redeemed", label: t("browse.filter.redeemed") },
                    ],
                  },
                  {
                    id: "showcase-type-filter",
                    label: t("browse.filter.type"),
                    value: opsTypeFilter,
                    onChange: setOpsTypeFilter,
                    options: [
                      { value: "", label: t("browse.filter.allTypes") },
                      { value: "instant", label: t("browse.filter.instant") },
                      { value: "scheduled", label: t("browse.filter.scheduled") },
                    ],
                  },
                ]}
                customControls={[
                  <Button
                    key="add-award"
                    onClick={() =>
                      setOpsBrowseRows((current) => [
                        ...current,
                        {
                          award: `New Award ${current.length + 1}`,
                          status: "pending",
                          type: "instant",
                          recipient: "Unassigned",
                        },
                      ])
                    }
                  >
                    {t("browse.filters.add")}
                  </Button>,
                ]}
              />
              {opsBrowseView === "table" ? (
                <div className="browse-table-wrap">
                  <DataTable
                    shellClassName="browse-table-shell"
                    className="browse-table"
                    headers={[
                      { id: "award", header: t("browse.col.award"), sortable: true },
                      { id: "status", header: t("browse.col.status"), sortable: true },
                      { id: "type", header: t("browse.col.type"), sortable: true },
                      { id: "recipient", header: t("browse.col.recipient"), sortable: true },
                    ]}
                    sort={opsBrowseSort}
                    onSortChange={setOpsBrowseSort}
                  >
                    {opsSortedRows.map((row) => (
                      <tr key={`${row.award}-${row.recipient}`}>
                        <td>
                          <div className="browse-table-primary">{row.award}</div>
                        </td>
                        <td>{t(`browse.filter.${row.status}`)}</td>
                        <td>{t(`browse.filter.${row.type}`)}</td>
                        <td>{row.recipient}</td>
                      </tr>
                    ))}
                  </DataTable>
                </div>
              ) : (
                <div className="showcase-browse-grid-preview">
                  {opsSortedRows.map((row) => (
                    <div key={`${row.award}-${row.recipient}-grid`} className="showcase-browse-tile">
                      <strong>{row.award}</strong>
                      <span>{t(`browse.filter.${row.status}`)} - {t(`browse.filter.${row.type}`)}</span>
                      <span>{row.recipient}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="showcase-browse-meta">
                {t("browse.filters.meta", {
                  status: opsStatusFilter || t("browse.all"),
                  type: opsTypeFilter || t("browse.all"),
                  visible: opsSortedRows.length,
                  total: opsBrowseRows.length,
                })}
                {opsBrowseSort ? ` · sort=${opsBrowseSort.columnId}:${opsBrowseSort.direction}` : ""}
              </div>
            </div>
          </Card>

          <Card className="showcase-demo-card showcase-browse-card">
            <div className="showcase-demo-header">
              <div>
                <h3>{t("browse.calendar.title")}</h3>
                <p>{t("browse.calendar.description")}</p>
              </div>
              <ConfigTrigger onClick={() => setActiveConfig("browseCalendar")} />
            </div>
            <div className="showcase-demo-preview showcase-browse-surface">
              <BrowseListControls
                heading={t("browse.calendar.heading")}
                viewMode={calendarBrowseView}
                onViewModeChange={(next) => {
                  setCalendarBrowseView(next);
                  if (next === "calendar") {
                    setCalendarScope("month");
                  }
                }}
                allowCalendarView
                calendarScope={calendarScope}
                onCalendarScopeChange={setCalendarScope}
                searchValue={calendarSearchValue}
                searchPlaceholder={t("browse.calendar.search")}
                onSearchChange={setCalendarSearchValue}
                onExportToExcel={exportCalendarBrowseRows}
                filters={[
                  {
                    id: "showcase-calendar-status-filter",
                    label: t("browse.filter.status"),
                    value: calendarStatusFilter,
                    onChange: setCalendarStatusFilter,
                    options: [
                      { value: "", label: t("browse.filter.allStatuses") },
                      { value: "scheduled", label: t("browse.filter.scheduled") },
                      { value: "active", label: t("browse.filter.active") },
                      { value: "completed", label: t("browse.filter.completed") },
                    ],
                  },
                ]}
                customControls={[
                  <Button
                    key="add-campaign"
                    onClick={() =>
                      setCalendarBrowseRows((current) => [
                        ...current,
                        {
                          campaign: `New Campaign ${current.length + 1}`,
                          status: "scheduled",
                          startDate: "2026-07-22",
                          endDate: "2026-07-28",
                        },
                      ])
                    }
                  >
                    {t("browse.calendar.add")}
                  </Button>,
                ]}
              />
              {calendarBrowseView === "calendar" ? (
                <div className="showcase-calendar-preview">
                  <div className="showcase-calendar-header">
                    <div>
                      <strong>{selectedDayTitle ?? monthLabel}</strong>
                      <span>{t("browse.calendar.scheduled", { count: calendarFilteredRows.length })}</span>
                    </div>
                    <div className="showcase-calendar-nav" role="group" aria-label={t("browse.calendar.navAria")}>
                      <button type="button" className="secondary-btn" onClick={showPreviousCalendarMonth}>{t("common.previous")}</button>
                      {selectedCalendarDay ? (
                        <button type="button" className="secondary-btn" onClick={closeCalendarDay}>{t("browse.calendar.month")}</button>
                      ) : null}
                      <button type="button" className="secondary-btn" onClick={showCurrentCalendarMonth}>{t("browse.calendar.today")}</button>
                      <button type="button" className="secondary-btn" onClick={showNextCalendarMonth}>{t("common.next")}</button>
                    </div>
                  </div>
                  {selectedCalendarDay ? (
                    <div className="showcase-calendar-day-view">
                      {(eventsByDay[selectedCalendarDay.getDate()] ?? []).map((eventRow) => (
                        <div key={`${eventRow.campaign}-${eventRow.startDate}-day-view`} className="showcase-calendar-day-item">
                          <div>
                            <div className="showcase-calendar-day-item-title">{eventRow.campaign}</div>
                            <div className="showcase-calendar-day-item-meta">{eventRow.startDate} {t("browse.to")} {eventRow.endDate}</div>
                          </div>
                          <span className={`showcase-calendar-item-status is-${eventRow.status}`}>{t(`browse.filter.${eventRow.status}`)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="showcase-calendar-weekdays" aria-hidden="true">
                        <span>{t("browse.weekday.sun")}</span>
                        <span>{t("browse.weekday.mon")}</span>
                        <span>{t("browse.weekday.tue")}</span>
                        <span>{t("browse.weekday.wed")}</span>
                        <span>{t("browse.weekday.thu")}</span>
                        <span>{t("browse.weekday.fri")}</span>
                        <span>{t("browse.weekday.sat")}</span>
                      </div>
                      <div className="showcase-calendar-grid" role="grid" aria-label={`${monthLabel} calendar preview`}>
                        {Array.from({ length: Math.ceil(paddedCalendarCells.length / 7) }, (_, rowIndex) => {
                          const rowCells = paddedCalendarCells.slice(rowIndex * 7, rowIndex * 7 + 7);
                          return (
                            <div key={`calendar-row-${rowIndex}`} className="showcase-calendar-row" role="row">
                              {rowCells.map((day, cellOffset) => {
                                const index = (rowIndex * 7) + cellOffset;
                                const events = day ? (eventsByDay[day] ?? []) : [];
                                const today = new Date();
                                const isToday = day
                                  ? (today.getFullYear() === showcaseCalendarYear
                                    && today.getMonth() === showcaseCalendarMonth - 1
                                    && today.getDate() === day)
                                  : false;

                                if (!day) {
                                  return <div key={`calendar-cell-${index}`} className="showcase-calendar-cell is-empty" role="gridcell" />;
                                }

                                return (
                                  <div key={`calendar-cell-${index}`} className="showcase-calendar-cell" role="gridcell">
                                    <button
                                      type="button"
                                      className={`showcase-calendar-cell-button${isToday ? " is-today" : ""}${events.length > 0 ? " has-items" : ""}`}
                                      onClick={() => openCalendarDay(day)}
                                      aria-label={`Open ${events.length} campaigns for ${showcaseCalendarYear}-${String(showcaseCalendarMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`}
                                    >
                                      <div className="showcase-calendar-day">{day}</div>
                                      {events.slice(0, 3).map((eventRow) => (
                                        <div key={`${eventRow.campaign}-${eventRow.startDate}`} className={`showcase-calendar-event is-${eventRow.status}`} title={t(`browse.filter.${eventRow.status}`)}>
                                          <strong>{eventRow.campaign}</strong>
                                          <span>{eventRow.startDate} {t("browse.to")} {eventRow.endDate}</span>
                                        </div>
                                      ))}
                                      {events.length > 3 ? <div className="showcase-calendar-more">{t("browse.calendar.more", { count: events.length - 3 })}</div> : null}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              ) : calendarBrowseView === "table" ? (
                <div className="browse-table-wrap">
                  <DataTable
                    shellClassName="browse-table-shell"
                    className="browse-table"
                    headers={[
                      { id: "campaign", header: t("browse.col.campaign"), sortable: true },
                      { id: "status", header: t("browse.col.status"), sortable: true },
                      { id: "startDate", header: t("browse.col.startDate"), sortable: true },
                      { id: "endDate", header: t("browse.col.endDate"), sortable: true },
                    ]}
                    sort={calendarBrowseSort}
                    onSortChange={setCalendarBrowseSort}
                  >
                    {calendarSortedRows.map((row) => (
                      <tr key={`${row.campaign}-${row.startDate}`}>
                        <td>
                          <div className="browse-table-primary">{row.campaign}</div>
                        </td>
                        <td>{t(`browse.filter.${row.status}`)}</td>
                        <td>{row.startDate}</td>
                        <td>{row.endDate}</td>
                      </tr>
                    ))}
                  </DataTable>
                </div>
              ) : (
                <div className="showcase-browse-grid-preview">
                  {calendarSortedRows.map((row) => (
                    <div key={`${row.campaign}-grid`} className="showcase-browse-tile">
                      <strong>{row.campaign}</strong>
                      <span>{t(`browse.filter.${row.status}`)}</span>
                      <span>{row.startDate} {t("browse.to")} {row.endDate}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="showcase-browse-meta">{t("browse.calendar.meta", { visible: calendarSortedRows.length, total: calendarBrowseRows.length })}{calendarBrowseSort ? ` · sort=${calendarBrowseSort.columnId}:${calendarBrowseSort.direction}` : ""}</div>
            </div>
          </Card>
        </div>
      </PanelSection>

      <div className="showcase-grid two-column">
        <DemoCard title={t("demo.dataTable.title")} description={t("demo.dataTable.description")} onConfigure={() => setActiveConfig("dataTable")}>
          <DataTable headers={tableHeaders}>
            {tableRows.map((row, rowIndex) => (
              <tr key={`${rowIndex}-${row.join("-")}`}>
                {row.map((cell, cellIndex) => (
                  <td key={`${rowIndex}-${cellIndex}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </DataTable>
        </DemoCard>

        <DemoCard title={t("demo.emptyState.title")} description={t("demo.emptyState.description")} onConfigure={() => setActiveConfig("emptyState")}>
          <EmptyState {...emptyStateConfig} />
        </DemoCard>
      </div>

      <PanelSection eyebrow={t("section.modal.eyebrow")} title={t("section.modal.title")} meta={t("section.modal.meta")} compact actions={<ConfigTrigger onClick={() => setActiveConfig("modalDialog")} />}>
        <p className="showcase-copy">{t("section.modal.copy")}</p>
        <div className="showcase-action-row">
          <Button onClick={() => setIsModalOpen(true)}>{t("section.modal.open")}</Button>
        </div>
      </PanelSection>

      <PanelSection eyebrow={t("section.popup.eyebrow")} title={t("section.popup.title")} meta={t("section.popup.meta")} compact actions={<ConfigTrigger onClick={() => setActiveConfig("popupForm")} />}>
        <p className="showcase-copy">
          {t("section.popup.copy")}
        </p>
        <div className="showcase-action-row">
          <Button onClick={openPopupCreate}>{t("section.popup.new")}</Button>
        </div>
        <div className="browse-table-wrap">
          <table className="browse-table">
            <thead>
              <tr>
                <th>{t("section.popup.name")}</th>
                <th>{t("section.popup.owner")}</th>
                <th>{t("section.popup.budget")}</th>
                <th>{t("section.popup.status")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {popupRows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="browse-table-primary">{row.name}</div>
                  </td>
                  <td>{row.owner}</td>
                  <td>{row.budget}</td>
                  <td>
                    <StatusBadge status={row.active ? "active" : "inactive"} />
                  </td>
                  <td>
                    <Button variant="secondary" onClick={() => openPopupEdit(row)}>
                      {t("section.popup.edit")}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PanelSection>

      {isModalOpen ? (
        <ModalDialog
          title={modalConfig.title}
          subtitle={modalConfig.subtitle}
          onClose={() => setIsModalOpen(false)}
          footer={<Button onClick={() => setIsModalOpen(false)}>{modalConfig.footerLabel}</Button>}
          showCloseButton={modalConfig.showCloseButton}
        >
          <p className="showcase-copy">{modalConfig.body}</p>
        </ModalDialog>
      ) : null}

      {popupMode ? (
        <PopupForm
          title={popupMode === "create" ? popupFormConfig.createTitle : popupFormConfig.editTitle}
          subtitle={popupMode === "create" ? popupFormConfig.createSubtitle : popupFormConfig.editSubtitle}
          onClose={closePopupForm}
          onSubmit={savePopupForm}
          draggable={popupFormConfig.draggable}
          closeOnOverlayClick={popupFormConfig.closeOnOverlayClick}
          footer={
            <>
              <Button type="submit">{popupMode === "create" ? t("section.popup.create") : t("section.popup.save")}</Button>
              <Button type="button" variant="secondary" onClick={closePopupForm}>
                {t("section.popup.cancel")}
              </Button>
            </>
          }
        >
          <div className="showcase-control-grid">
            <TextField
              htmlFor="showcase-popup-name"
              label={t("section.popup.name")}
              required
              value={popupDraft.name}
              onChange={(event: InputChangeEvent) =>
                setPopupDraft((current) => ({ ...current, name: event.target.value }))
              }
            />
            <TextField
              htmlFor="showcase-popup-owner"
              label={t("section.popup.owner")}
              value={popupDraft.owner}
              onChange={(event: InputChangeEvent) =>
                setPopupDraft((current) => ({ ...current, owner: event.target.value }))
              }
            />
            <CurrencyField
              htmlFor="showcase-popup-budget"
              label={t("section.popup.budget")}
              prefix={currencySymbol}
              value={popupDraft.budget}
              onChange={(event: InputChangeEvent) =>
                setPopupDraft((current) => ({ ...current, budget: event.target.value }))
              }
            />
            <CheckboxField
              checked={popupDraft.active}
              label={t("section.popup.active")}
              onChange={(event: InputChangeEvent) =>
                setPopupDraft((current) => ({ ...current, active: event.target.checked }))
              }
            />
          </div>
        </PopupForm>
      ) : null}

      {renderConfigModal()}
    </div>
  );
}

const SHOWCASE_LOCALES = [
  { id: "en-ZA", label: "English (South Africa)" },
  { id: "en-US", label: "English (USA)" },
  { id: "en", label: "English" },
  { id: "af", label: "Afrikaans" },
  { id: "zu", label: "isiZulu" },
  { id: "fr-FR", label: "Français (France)" },
  { id: "fr-CA", label: "Français (Canada)" },
  { id: "es-ES", label: "Español (España)" },
  { id: "es-AR", label: "Español (Argentina)" },
] as const;

function PlaceholderPage({
  titleKey,
  descriptionKey,
}: {
  titleKey: string;
  descriptionKey: string;
}) {
  const { t } = useShowcaseI18n();
  return (
    <div className="showcase-page">
      <PageHero eyebrow={t(titleKey)} title={t(titleKey)} description={t(descriptionKey)} />
    </div>
  );
}

export default function App() {
  const lookAndFeel = useLookAndFeel();
  const [locale, setLocale] = React.useState<string>(() => resolveBrowserLocale());
  const i18n = React.useMemo(() => createShowcaseI18n(locale), [locale]);
  setDefaultI18n(i18n);
  const navItems = React.useMemo(
    () => (lookAndFeel === "fluent" ? buildFluentNavItems(i18n.t) : buildLunarqNavItems(i18n.t)),
    [i18n.t, lookAndFeel],
  );
  const { userName, userEmail } = useAdminUser(async () => ({
    name: "System Administrator",
    email: "admin@lunarq.com",
  }));

  return (
    <ShowcaseI18nProvider i18n={i18n}>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <AdminShell
          key={locale}
          i18n={i18n}
          navItems={navItems}
          logo={
            <div className="logo showcase-logo">
              <div className="showcase-logo-mark">LQ</div>
              <div className="logo-text">
                <div className="logo-title">LUNARQ</div>
                <div className="logo-subtitle">{i18n.t("shell.logoSubtitle")}</div>
              </div>
            </div>
          }
          topBarContent={
            <SessionInfo
              i18n={i18n}
              userManager={mockUserManager}
              apiLabel="https://api.example.lunarq"
              authority="https://identity.example.lunarq"
            formatDateTime={(value) => i18n.formatDateTime(value)}
            />
          }
          topBarActions={
            <div className="showcase-top-actions">
              <label className="showcase-locale-switcher">
                <span className="showcase-locale-switcher-label">{i18n.t("shell.locale")}</span>
                <select
                  aria-label={i18n.t("shell.localeAria")}
                  value={locale}
                  onChange={(event) => setLocale(event.target.value)}
                >
                  {SHOWCASE_LOCALES.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <ThemeButton i18n={i18n} />
            </div>
          }
          userName={userName}
          userEmail={userEmail}
          onSignOut={() => undefined}
        >
          <Routes>
            <Route path="/app" element={<ShowcaseContent />} />
            <Route path="/app/help" element={<Navigate to="/app/help/components" replace />} />
            <Route path="/app/help/:sectionId" element={<HelpPage />} />
            <Route
              path="/app/reports"
              element={<PlaceholderPage titleKey="reports.title" descriptionKey="reports.description" />}
            />
            <Route
              path="/app/settings"
              element={<PlaceholderPage titleKey="settings.title" descriptionKey="settings.description" />}
            />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Routes>
        </AdminShell>
      </BrowserRouter>
    </ShowcaseI18nProvider>
  );
}
