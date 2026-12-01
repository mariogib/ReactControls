import * as React from "react";
import { useEffect, useState } from "react";
import { createFluentNavIcon, createFluentNavIcons } from "../admin/fluentNavIcons.js";
import { getDefaultI18n, type I18nApi } from "../i18n/index.js";

export interface MaintenanceScreenProps {
  apiEndpoint: string;
  lastCheck: Date;
  checkAttempts: number;
  error?: string;
  i18n?: I18nApi;
}

const navIcons = createFluentNavIcons(React);

export function MaintenanceScreen({
  apiEndpoint,
  lastCheck,
  checkAttempts,
  i18n = getDefaultI18n(),
}: MaintenanceScreenProps) {
  const { t, locale } = i18n;
  const [dots, setDots] = useState("");

  const refreshIcon = createFluentNavIcon(
    React,
    ["M15.5 6.5A6.5 6.5 0 1 0 16 10", "M13.25 3.75 15.5 6.5 12.75 7.75"],
    t("maintenance.autoRecoveryIcon"),
  );
  const tipIcon = createFluentNavIcon(
    React,
    [
      "M10 3.5a4.75 4.75 0 0 1 2.85 8.55c-.55.4-.85.95-.85 1.55V14.5H8v-.9c0-.6-.3-1.15-.85-1.55A4.75 4.75 0 0 1 10 3.5Z",
      "M8.25 16.25h3.5",
    ],
    t("maintenance.tipIcon"),
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setDots((previous) => (previous.length >= 3 ? "" : `${previous}.`));
    }, 500);

    return () => window.clearInterval(interval);
  }, []);

  const formatLocale = locale === "en" || locale.startsWith("en-") ? "en-US" : locale;
  const formattedLastCheck = lastCheck.toLocaleTimeString(formatLocale, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return (
    <div className="maintenance-page">
      <div className="maintenance-container">
        <div className="maintenance-content">
          <div className="maintenance-icon" aria-hidden="true">
            {navIcons.maintenance}
          </div>

          <h1 className="maintenance-title">{t("maintenance.title")}</h1>

          <p className="maintenance-description">
            {t("maintenance.description")}
            <br />
            {t("maintenance.descriptionFollow")}
          </p>

          <div className="connection-status">
            <div className="status-header">
              <span className="status-indicator"></span>
              <span className="status-label">{t("maintenance.connectionStatus")}</span>
              <span className="status-value">
                {t("maintenance.checking")}
                {dots}
              </span>
            </div>

            <div className="status-details">
              <div className="status-row">
                <span className="status-key">{t("maintenance.apiEndpoint")}</span>
                <span className="status-endpoint">{apiEndpoint}</span>
              </div>
              <div className="status-row">
                <span className="status-key">{t("maintenance.lastCheck")}</span>
                <span className="status-time">{formattedLastCheck}</span>
              </div>
              <div className="status-row">
                <span className="status-key">{t("maintenance.checkAttempts")}</span>
                <span className="status-count">{checkAttempts}</span>
              </div>
            </div>
          </div>

          <div className="info-boxes">
            <div className="info-box info-box-primary">
              <div className="info-box-icon" aria-hidden="true">
                {refreshIcon}
              </div>
              <div className="info-box-content">
                <h3 className="info-box-title">{t("maintenance.autoRecoveryTitle")}</h3>
                <p className="info-box-text">{t("maintenance.autoRecoveryText")}</p>
              </div>
            </div>

            <div className="info-box info-box-secondary">
              <div className="info-box-icon" aria-hidden="true">
                {tipIcon}
              </div>
              <div className="info-box-content">
                <h3 className="info-box-title">{t("maintenance.whatToDoTitle")}</h3>
                <p className="info-box-text">{t("maintenance.whatToDoText")}</p>
              </div>
            </div>
          </div>

          <div className="possible-causes">
            <h3 className="causes-title">{t("maintenance.causesTitle")}</h3>
            <ul className="causes-list">
              <li>{t("maintenance.cause1")}</li>
              <li>{t("maintenance.cause2")}</li>
              <li>{t("maintenance.cause3")}</li>
            </ul>
          </div>

          <p className="maintenance-footer">{t("maintenance.footer")}</p>

          <div className="loading-dots">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MaintenanceScreen;
