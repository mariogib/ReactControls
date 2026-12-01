import React from "react";
import { useParams, useSearchParams } from "react-router-dom";
import {
  createButton,
  createModalDialog,
  createPageHero,
  createPanelSection,
} from "@lunarq/frontend-shared";
import "@lunarq/frontend-shared/maintenance/index.css";
import { getHelpSection, type HelpItem } from "./help/sections";
import { useShowcaseI18n } from "./i18n";

const Button = createButton(React);
const ModalDialog = createModalDialog(React);
const PageHero = createPageHero(React);
const PanelSection = createPanelSection(React);

function HelpExampleModal({
  item,
  onClose,
}: {
  item: HelpItem;
  onClose: () => void;
}) {
  const { t } = useShowcaseI18n();
  const Example = item.Example;
  const titleKey = `help.item.${item.id}.title`;
  const translatedTitle = t(titleKey);
  const modalTitle = translatedTitle === titleKey ? item.title : translatedTitle;
  const [maximized, setMaximized] = React.useState(false);

  React.useEffect(() => {
    setMaximized(false);
  }, [item.id]);

  return (
    <ModalDialog
      title={modalTitle}
      subtitle={t("help.modalSubtitle")}
      contentClassName={[
        "showcase-help-modal",
        maximized ? "showcase-help-modal-maximized" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      bodyClassName="showcase-help-modal-body"
      onClose={onClose}
      headerActions={
        <button
          type="button"
          className="showcase-help-modal-maximize"
          onClick={() => setMaximized((current) => !current)}
          aria-label={maximized ? t("help.restoreAria") : t("help.maximizeAria")}
          title={maximized ? t("help.restore") : t("help.maximize")}
        >
          {maximized ? "❐" : "□"}
        </button>
      }
      footer={
        <div className="showcase-help-modal-footer">
          <Button
            variant="secondary"
            onClick={() => setMaximized((current) => !current)}
          >
            {maximized ? t("help.restore") : t("help.maximize")}
          </Button>
          <Button onClick={onClose}>{t("help.close")}</Button>
        </div>
      }
    >
      <section className="showcase-help-example">
        <h4>{t("help.workingExample")}</h4>
        <div className="showcase-help-example-preview">
          <Example />
        </div>
      </section>
      <section className="showcase-help-example">
        <h4>{t("help.code")}</h4>
        <pre className="showcase-code-block">
          <code>{item.code}</code>
        </pre>
      </section>
    </ModalDialog>
  );
}

function findHelpItem(sectionId: string | undefined, exampleId: string | null): HelpItem | null {
  if (!exampleId) {
    return null;
  }
  const section = getHelpSection(sectionId);
  for (const group of section.groups) {
    const match = group.items.find((item) => item.id === exampleId);
    if (match) {
      return match;
    }
  }
  return null;
}

export default function HelpPage() {
  const { t } = useShowcaseI18n();
  const { sectionId } = useParams<{ sectionId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const section = getHelpSection(sectionId);
  const exampleId = searchParams.get("example");
  const activeItem = React.useMemo(
    () => findHelpItem(sectionId, exampleId),
    [exampleId, sectionId],
  );

  const openExample = (item: HelpItem) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set("example", item.id);
        return next;
      },
      { replace: false },
    );
  };

  const closeExample = () => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("example");
        return next;
      },
      { replace: true },
    );
  };

  const translate = (key: string, fallback: string) => {
    const value = t(key);
    return value === key ? fallback : value;
  };

  const itemCount = section.groups.reduce((total, group) => total + group.items.length, 0);
  const sectionTitle = t(`help.section.${section.id}.title`);
  const sectionDescription = t(`help.section.${section.id}.description`);

  return (
    <div className="showcase-page showcase-help-page">
      <PageHero
        eyebrow={t("help.eyebrow")}
        title={sectionTitle}
        description={sectionDescription}
        actions={
          <div className="showcase-help-section-meta">
            {t("help.sectionMeta", { groups: section.groups.length, topics: itemCount })}
          </div>
        }
      />

      {section.groups.map((group) => (
        <PanelSection
          key={group.id}
          eyebrow={translate(`help.group.${group.id}.eyebrow`, group.eyebrow)}
          title={translate(`help.group.${group.id}.title`, group.title)}
          meta={
            group.items.length === 1
              ? t("help.groupMeta", { count: group.items.length })
              : t("help.groupMetaPlural", { count: group.items.length })
          }
          compact
        >
          <div className="showcase-help-list">
            {group.items.map((item) => (
              <article key={item.id} className="showcase-help-item">
                <div className="showcase-help-item-copy">
                  <h3>{translate(`help.item.${item.id}.title`, item.title)}</h3>
                  <p>{translate(`help.item.${item.id}.description`, item.description)}</p>
                </div>
                <Button variant="secondary" onClick={() => openExample(item)}>
                  {t("help.viewExample")}
                </Button>
              </article>
            ))}
          </div>
        </PanelSection>
      ))}

      {activeItem ? <HelpExampleModal item={activeItem} onClose={closeExample} /> : null}
    </div>
  );
}
