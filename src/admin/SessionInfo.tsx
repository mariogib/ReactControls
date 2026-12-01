import { getDefaultI18n, type I18nApi, type TranslateFn } from "../i18n/index.js";
import { getRolesFromSessionUser, isSystemAdministratorUser, type SessionUserLike } from "./sessionAccess.js";

interface SessionSnapshot {
  name: string;
  email: string;
  subject: string;
  expiresAt: string;
  scopes: string[];
  roles: string[];
}

interface UserManagerLike {
  getUser(): Promise<SessionUserLike | null>;
}

type ReactNodeLike = any;

type SetStateAction<T> = T | ((previousState: T) => T);
type Dispatch<T> = (value: SetStateAction<T>) => void;

interface ReactSessionApi {
  useState<T>(initialState: T | (() => T)): [T, Dispatch<T>];
  useEffect(effect: () => void | (() => void), dependencies?: readonly unknown[]): void;
  useRef<T>(initialValue: T): { current: T };
  createElement(type: any, props?: Record<string, unknown> | null, ...children: ReactNodeLike[]): ReactNodeLike;
  Fragment: any;
}

export interface SessionInfoProps {
  userManager: UserManagerLike;
  apiLabel: string;
  authority: string;
  formatDateTime: (value: Date) => string;
  i18n?: I18nApi;
}

export function createSessionInfo(react: ReactSessionApi) {
  return function SessionInfo({
    userManager,
    apiLabel,
    authority,
    formatDateTime,
    i18n = getDefaultI18n(),
  }: SessionInfoProps) {
    const { t } = i18n;
    const [canView, setCanView] = react.useState(false);
    const [isOpen, setIsOpen] = react.useState(false);
    const [sessionData, setSessionData] = react.useState<SessionSnapshot | null>(null);
    const containerRef = react.useRef<HTMLElement | null>(null);

    react.useEffect(() => {
      let cancelled = false;

      void (async () => {
        const user = await userManager.getUser();
        if (!cancelled) {
          setCanView(isSystemAdministratorUser(user));
        }
      })();

      return () => {
        cancelled = true;
      };
    }, [userManager]);

    react.useEffect(() => {
      if (!isOpen) {
        return;
      }

      let cancelled = false;

      void (async () => {
        const user = await userManager.getUser();
        if (cancelled) {
          return;
        }

        setCanView(isSystemAdministratorUser(user));
        if (!user) {
          setSessionData(null);
          return;
        }

        const profile = (user.profile ?? {}) as Record<string, unknown>;
        setSessionData({
          name: readClaim(profile, ["name", "preferred_username"], t("session.unknown")),
          email: readClaim(profile, ["email"], t("session.notProvided")),
          subject: readClaim(profile, ["sub"], t("session.unknown")),
          expiresAt:
            typeof (user as { expires_at?: number }).expires_at === "number"
              ? formatDateTime(new Date((user as { expires_at: number }).expires_at * 1000))
              : t("session.unknown"),
          scopes:
            typeof (user as { scope?: string | null }).scope === "string"
              ? (user as { scope: string }).scope.split(" ").filter(Boolean)
              : [],
          roles: getRolesFromSessionUser(user),
        });
      })();

      return () => {
        cancelled = true;
      };
    }, [formatDateTime, isOpen, t, userManager]);

    react.useEffect(() => {
      if (!isOpen) {
        return;
      }

      const handlePointerDown = (event: MouseEvent) => {
        const nextTarget = event.target;
        if (!(nextTarget instanceof Node)) {
          return;
        }

        if (containerRef.current?.contains(nextTarget)) {
          return;
        }

        setIsOpen(false);
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setIsOpen(false);
        }
      };

      document.addEventListener("mousedown", handlePointerDown);
      window.addEventListener("keydown", handleKeyDown);

      return () => {
        document.removeEventListener("mousedown", handlePointerDown);
        window.removeEventListener("keydown", handleKeyDown);
      };
    }, [isOpen]);

    if (!canView) {
      return null;
    }

    const sessionStateLabel = sessionData
      ? t("session.expires", { when: sessionData.expiresAt })
      : t("session.viewDetails");
    const roleSummary = sessionData?.roles[0] ?? t("session.systemAdmin");

    return react.createElement(
      "div",
      { className: "session-info-container", ref: containerRef },
      react.createElement(
        "button",
        {
          className: "session-info-button",
          onClick: () => setIsOpen((previousState) => !previousState),
          title: t("session.showDetails"),
          type: "button",
          "aria-expanded": isOpen,
          "aria-haspopup": "dialog",
        },
        react.createElement(
          "span",
          { className: "session-trigger-avatar", "aria-hidden": true },
          sessionData?.name?.charAt(0).toUpperCase() ?? "S",
        ),
        react.createElement(
          "span",
          { className: "session-trigger-copy" },
          react.createElement("span", { className: "session-trigger-title" }, roleSummary),
          react.createElement("span", { className: "session-trigger-subtitle" }, sessionStateLabel),
        ),
        react.createElement("span", { className: "session-trigger-chevron", "aria-hidden": true }, isOpen ? "▴" : "▾"),
      ),
      isOpen
        ? react.createElement(
            "div",
            { className: "session-panel", role: "dialog", "aria-label": t("session.information") },
            react.createElement(
              "div",
              { className: "session-panel-header" },
              react.createElement(
                "div",
                { className: "session-panel-identity" },
                react.createElement(
                  "div",
                  { className: "session-panel-avatar", "aria-hidden": true },
                  sessionData?.name?.charAt(0).toUpperCase() ?? "S",
                ),
                react.createElement(
                  "div",
                  { className: "session-panel-title-block" },
                  react.createElement(
                    "div",
                    { className: "session-panel-title" },
                    sessionData?.name ?? t("session.information"),
                  ),
                  react.createElement(
                    "div",
                    { className: "session-panel-subtitle" },
                    sessionData?.email ?? t("session.noActiveSession"),
                  ),
                ),
              ),
              react.createElement(
                "button",
                {
                  className: "close-btn",
                  onClick: () => setIsOpen(false),
                  type: "button",
                  "aria-label": t("session.closePanel"),
                },
                "×",
              ),
            ),
            react.createElement(
              "div",
              { className: "session-panel-content" },
              sessionData
                ? buildSessionFields(react, sessionData, apiLabel, authority, t)
                : react.createElement("p", { className: "no-session" }, t("session.noActiveSessionFound")),
            ),
          )
        : null,
    );
  };
}

function readClaim(profile: Record<string, unknown>, claimNames: string[], fallback: string) {
  for (const claimName of claimNames) {
    const value = profile[claimName];
    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  return fallback;
}

function buildSessionFields(
  react: ReactSessionApi,
  sessionData: SessionSnapshot,
  apiLabel: string,
  authority: string,
  t: TranslateFn,
) {
  return react.createElement(
    react.Fragment,
    null,
    react.createElement(
      "div",
      { className: "session-state-row" },
      createBadge(react, t("session.systemAdmin")),
      createBadge(react, sessionData.expiresAt),
    ),
    createField(react, t("session.subject"), sessionData.subject),
    createField(react, t("session.api"), apiLabel),
    createField(react, t("session.authority"), authority),
    createBadgeField(react, t("session.scopes"), sessionData.scopes, t("session.noScopes")),
    createBadgeField(react, t("session.roles"), sessionData.roles, t("session.noRoles")),
  );
}

function createField(react: ReactSessionApi, label: string, value: string) {
  return react.createElement(
    "div",
    { className: "session-field" },
    react.createElement("strong", null, label),
    react.createElement("span", { className: "session-field-value" }, value),
  );
}

function createBadge(react: ReactSessionApi, value: string) {
  return react.createElement("span", { className: "scope-badge" }, value);
}

function createBadgeField(react: ReactSessionApi, label: string, values: string[], emptyLabel: string) {
  const badges =
    values.length > 0
      ? values.map((value) => react.createElement("span", { key: value, className: "scope-badge" }, value))
      : [react.createElement("span", { className: "no-session", key: emptyLabel }, emptyLabel)];

  return react.createElement(
    "div",
    { className: "session-field session-scopes" },
    react.createElement("strong", null, label),
    react.createElement("div", { className: "scopes-list" }, ...badges),
  );
}
