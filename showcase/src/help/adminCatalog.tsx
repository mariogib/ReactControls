import React from "react";
import {
  createButton,
  createFluentNavIcons,
  createSessionInfo,
  createStatusMessage,
  createUseAdminUser,
  getRolesFromSessionUser,
  isSystemAdministratorUser,
} from "@lunarq/frontend-shared";
import { snippetCode, type HelpGroup } from "./types";
import { useShowcaseI18n } from "../i18n";

const Button = createButton(React);
const SessionInfo = createSessionInfo(React);
const StatusMessage = createStatusMessage(React);
const useAdminUser = createUseAdminUser(React);
const fluentIcons = createFluentNavIcons(React);

const mockUserManager = {
  async getUser() {
    return {
      profile: {
        name: "System Administrator",
        email: "admin@lunarq.com",
        sub: "system-admin-1",
        roles: ["system administrator", "operator"],
      },
      access_token: "demo-token",
      scope: "openid profile email roles",
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
    };
  },
};

function SessionInfoExample() {
  const { t } = useShowcaseI18n();
  return (
    <div className="showcase-stack" style={{ padding: 0 }}>
      <p className="showcase-copy">{t("helpex.admin.sessionIntro")}</p>
      <div className="showcase-help-session-host">
        <SessionInfo
          userManager={mockUserManager}
          apiLabel="https://api.example.lunarq"
          authority="https://identity.example.lunarq"
          formatDateTime={(value) =>
            value.toLocaleString("en-ZA", {
              year: "numeric",
              month: "short",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            })
          }
        />
      </div>
    </div>
  );
}

function UseAdminUserExample() {
  const { t } = useShowcaseI18n();
  const { userName, userEmail } = useAdminUser(async () => ({
    name: "Ava Patel",
    email: "ava@lunarq.com",
  }));

  return (
    <StatusMessage
      tone="info"
      title={userName || t("common.loading")}
      detail={userEmail || t("helpex.admin.resolvingIdentity")}
    />
  );
}

function SessionAccessExample() {
  const { t } = useShowcaseI18n();
  const user = {
    profile: {
      roles: ["system administrator", "editor"],
    },
  };
  const roles = getRolesFromSessionUser(user);
  const isAdmin = isSystemAdministratorUser(user);

  return (
    <div className="showcase-stack" style={{ padding: 0 }}>
      <StatusMessage
        tone={isAdmin ? "success" : "warning"}
        title={isAdmin ? t("helpex.admin.systemAdministrator") : t("helpex.admin.standardUser")}
        detail={t("helpex.admin.roles", { roles: roles.join(", ") })}
      />
      <Button variant="secondary" onClick={() => undefined}>
        {t("helpex.admin.pureFunctions")}
      </Button>
    </div>
  );
}

function FluentNavIconsExample() {
  const { t } = useShowcaseI18n();
  const entries = Object.entries(fluentIcons) as Array<[string, React.ReactNode]>;
  return (
    <div className="showcase-stack" style={{ padding: 0 }}>
      <p className="showcase-copy">
        {t("helpex.admin.fluentIntro")}
      </p>
      <div className="showcase-action-row">
        {entries.map(([name, icon]) => (
          <div key={name} className="showcase-fluent-nav-sample" title={name}>
            <span className="showcase-fluent-nav-icon">{icon}</span>
            <span className="showcase-copy">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminShellExample() {
  const { t } = useShowcaseI18n();
  return (
    <div className="showcase-stack" style={{ padding: 0 }}>
      <StatusMessage
        tone="info"
        title="AdminShell"
        detail={t("helpex.admin.shellDetail")}
      />
      <pre className="showcase-code-block">{`const AdminShell = createAdminShell(React, NavLink);
const fluentIcons = createFluentNavIcons(React);

<AdminShell
  navItems={[
    { to: "/app", end: true, label: "Overview", icon: fluentIcons.overview },
    { to: "/app/help", label: "Help", icon: fluentIcons.help },
  ]}
  logo={<div>Logo</div>}
  userName="Admin"
  userEmail="admin@lunarq.com"
  defaultSidebarOpen
  showContentRefresh
  onContentRefresh={() => void queryClient.invalidateQueries()}
  topBarActions={<ThemeButton />}
  onSignOut={() => {}}
>
  <Outlet />
</AdminShell>`}</pre>
    </div>
  );
}

export const ADMIN_HELP_GROUPS: HelpGroup[] = [
  {
    id: "adminShell",
    eyebrow: "Admin",
    title: "Shell & Session",
    items: [
      {
        id: "adminShell",
        title: "AdminShell",
        description:
          "App chrome with hideable sidebar, Fluent or glyph nav icons, content refresh, and top-bar actions.",
        code: snippetCode(
          'import { createAdminShell, createFluentNavIcons } from "@lunarq/frontend-shared";\nimport { NavLink } from "react-router-dom";',
          `const AdminShell = createAdminShell(React, NavLink);
const fluentIcons = createFluentNavIcons(React);`,
          `export function AppShell({ children }) {
  return (
    <AdminShell
      navItems={[{ to: "/app", end: true, label: "Overview", icon: fluentIcons.overview }]}
      logo={<div>Logo</div>}
      userName="Admin"
      userEmail="admin@lunarq.com"
      showContentRefresh
      onContentRefresh={() => {}}
      defaultSidebarOpen
      onSignOut={() => {}}
    >
      {children}
    </AdminShell>
  );
}`,
        ),
        Example: AdminShellExample,
      },
      {
        id: "fluentNavIcons",
        title: "Fluent nav icons",
        description:
          "createFluentNavIcons returns outline SVG glyphs for overview, projects, settings, help, and more.",
        code: snippetCode(
          'import { createFluentNavIcons } from "@lunarq/frontend-shared";',
          "const fluentIcons = createFluentNavIcons(React);",
          `export function Example() {
  return (
    <nav>
      <span>{fluentIcons.overview}</span>
      <span>{fluentIcons.projects}</span>
      <span>{fluentIcons.settings}</span>
    </nav>
  );
}`,
        ),
        Example: FluentNavIconsExample,
      },
      {
        id: "sessionInfo",
        title: "SessionInfo",
        description: "Session dropdown showing profile, roles, scopes, API, and authority.",
        code: snippetCode(
          'import { createSessionInfo } from "@lunarq/frontend-shared";',
          "const SessionInfo = createSessionInfo(React);",
          `export function Example({ userManager }) {
  return (
    <SessionInfo
      userManager={userManager}
      apiLabel="https://api.example.lunarq"
      authority="https://identity.example.lunarq"
      formatDateTime={(value) => value.toLocaleString()}
    />
  );
}`,
        ),
        Example: SessionInfoExample,
      },
      {
        id: "useAdminUser",
        title: "useAdminUser",
        description: "Resolve display name/email for the admin shell user block.",
        code: snippetCode(
          'import { createUseAdminUser } from "@lunarq/frontend-shared";',
          "const useAdminUser = createUseAdminUser(React);",
          `export function Example() {
  const { userName, userEmail } = useAdminUser(async () => ({
    name: "Ava Patel",
    email: "ava@lunarq.com",
  }));
  return <div>{userName} · {userEmail}</div>;
}`,
        ),
        Example: UseAdminUserExample,
      },
      {
        id: "sessionAccess",
        title: "Session access helpers",
        description: "getRolesFromSessionUser and isSystemAdministratorUser for role checks.",
        code: snippetCode(
          'import { getRolesFromSessionUser, isSystemAdministratorUser } from "@lunarq/frontend-shared";',
          "",
          `const roles = getRolesFromSessionUser(user);
const isAdmin = isSystemAdministratorUser(user);`,
        ),
        Example: SessionAccessExample,
      },
    ],
  },
];
