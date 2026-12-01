/// <reference types="node" />
import test from "node:test";
import assert from "node:assert/strict";
import {
  createI18n,
  createTranslator,
  interpolate,
  mergeMessages,
  resolveMessageCatalog,
} from "./index.js";
import { enMessages } from "./messages/en.js";

test("interpolate replaces named tokens", () => {
  assert.equal(interpolate("Hello {name}", { name: "Ada" }), "Hello Ada");
  assert.equal(interpolate("Missing {name}", {}), "Missing ");
});

test("createTranslator falls back to the key when missing", () => {
  const t = createTranslator({ "a.b": "Value" });
  assert.equal(t("a.b"), "Value");
  assert.equal(t("missing.key"), "missing.key");
  assert.equal(t("browse.showingRange", { start: 1, end: 10, total: 42 }), "browse.showingRange");
});

test("mergeMessages overlays overrides", () => {
  assert.deepEqual(mergeMessages({ a: "1", b: "2" }, { b: "x", c: "3" }), {
    a: "1",
    b: "x",
    c: "3",
  });
});

test("resolveMessageCatalog maps language tags to builtins", () => {
  assert.equal(resolveMessageCatalog("af-ZA")["browse.table"], "Tabel");
  assert.equal(resolveMessageCatalog("zu-ZA")["browse.table"], "Ithebula");
  assert.notEqual(resolveMessageCatalog("zu-ZA")["browse.table"], enMessages["browse.table"]);
  assert.equal(resolveMessageCatalog("zu-ZA")["common.previous"], "Okwangaphambilini");
  assert.equal(resolveMessageCatalog("fr-CA")["browse.table"], "Tableau");
  assert.notEqual(resolveMessageCatalog("fr-CA")["browse.table"], enMessages["browse.table"]);
  assert.equal(resolveMessageCatalog("fr-CA")["common.previous"], "Précédent");
  assert.notEqual(resolveMessageCatalog("fr-CA")["common.previous"], enMessages["common.previous"]);
  assert.equal(resolveMessageCatalog("es-AR")["browse.table"], "Tabla");
  assert.notEqual(resolveMessageCatalog("es-AR")["browse.table"], enMessages["browse.table"]);
  assert.equal(resolveMessageCatalog("es-AR")["common.previous"], "Anterior");
  assert.notEqual(resolveMessageCatalog("es-AR")["common.previous"], enMessages["common.previous"]);
  assert.equal(resolveMessageCatalog("es-MX"), resolveMessageCatalog("es-AR"));
  assert.equal(resolveMessageCatalog("es-ES")["common.previous"], "Anterior");
  assert.equal(resolveMessageCatalog("en")["browse.table"], "Table");
  assert.equal(resolveMessageCatalog("en-ZA"), resolveMessageCatalog("en"));
  assert.equal(resolveMessageCatalog("en-US"), resolveMessageCatalog("en"));
  assert.equal(resolveMessageCatalog("zz")["browse.table"], enMessages["browse.table"]);
});

test("createI18n translates browse chrome and formats numbers", () => {
  const en = createI18n("en");
  assert.equal(en.t("browse.exportExcel"), "Export to Excel");
  assert.equal(en.t("browse.showingRange", { start: 1, end: 25, total: 100 }), "Showing 1–25 of 100");

  const af = createI18n("af");
  assert.equal(af.t("browse.exportExcel"), "Voer uit na Excel");
  assert.equal(af.t("common.previous"), "Vorige");

  const zu = createI18n("zu");
  assert.equal(zu.t("browse.table"), "Ithebula");
  assert.equal(zu.t("common.previous"), "Okwangaphambilini");
  assert.notEqual(zu.t("browse.table"), en.t("browse.table"));
  assert.notEqual(zu.t("common.previous"), en.t("common.previous"));

  const frCA = createI18n("fr-CA");
  assert.equal(frCA.t("browse.table"), "Tableau");
  assert.equal(frCA.t("common.previous"), "Précédent");
  assert.equal(frCA.t("browse.exportExcel"), "Exporter vers Excel");
  assert.notEqual(frCA.t("browse.table"), en.t("browse.table"));
  assert.notEqual(frCA.t("common.previous"), en.t("common.previous"));

  const frFR = createI18n("fr-FR");
  assert.equal(frFR.t("browse.table"), "Tableau");
  assert.equal(frFR.t("common.previous"), "Précédent");
  assert.equal(frFR.t("browse.exportExcel"), "Exporter au format Excel");
  assert.notEqual(frFR.t("browse.table"), en.t("browse.table"));
  assert.notEqual(frFR.t("common.previous"), en.t("common.previous"));
  assert.notEqual(frFR.t("browse.exportExcel"), frCA.t("browse.exportExcel"));
  assert.notEqual(frFR.t("session.information"), frCA.t("session.information"));
  assert.equal(
    frFR.t("browse.showingRange", { start: 1, end: 25, total: 100 }),
    "Affichage de 1 à 25 sur 100",
  );
  assert.equal(resolveMessageCatalog("fr"), resolveMessageCatalog("fr-FR"));
  assert.notEqual(resolveMessageCatalog("fr-CA"), resolveMessageCatalog("fr-FR"));
  assert.deepEqual(
    Object.keys(resolveMessageCatalog("fr-FR")).sort(),
    Object.keys(resolveMessageCatalog("fr-CA")).sort(),
  );

  const esAR = createI18n("es-AR");
  assert.equal(esAR.t("browse.table"), "Tabla");
  assert.equal(esAR.t("common.previous"), "Anterior");
  assert.equal(esAR.t("browse.exportExcel"), "Exportar a Excel");
  assert.equal(esAR.t("browse.showingRange", { start: 1, end: 25, total: 100 }), "Mostrando 1–25 de 100");
  assert.notEqual(esAR.t("browse.table"), en.t("browse.table"));
  assert.notEqual(esAR.t("common.previous"), en.t("common.previous"));

  const esES = createI18n("es-ES");
  assert.equal(esES.t("browse.table"), "Tabla");
  assert.equal(esES.t("common.previous"), "Anterior");
  assert.equal(esES.t("browse.exportExcel"), "Exportar a Excel");
  assert.equal(esES.t("browse.showingRange", { start: 1, end: 25, total: 100 }), "Mostrando 1–25 de 100");
  assert.notEqual(esES.t("browse.table"), en.t("browse.table"));
  assert.notEqual(esES.t("common.previous"), en.t("common.previous"));
  // voseo (AR) vs usted (ES)
  assert.equal(esAR.t("browse.scrollToLoadMore"), "Desplazate para cargar más");
  assert.equal(esES.t("browse.scrollToLoadMore"), "Desplácese para cargar más");
  assert.notEqual(esES.t("browse.scrollToLoadMore"), esAR.t("browse.scrollToLoadMore"));
  assert.notEqual(esES.t("dateRange.chooseMonth"), esAR.t("dateRange.chooseMonth"));
  assert.equal(resolveMessageCatalog("es"), resolveMessageCatalog("es-ES"));
  assert.notEqual(resolveMessageCatalog("es-ES"), resolveMessageCatalog("es-AR"));
  assert.deepEqual(
    Object.keys(resolveMessageCatalog("es-ES")).sort(),
    Object.keys(enMessages).sort(),
  );

  const enZA = createI18n("en-ZA");
  assert.equal(enZA.t("browse.exportExcel"), en.t("browse.exportExcel"));
  assert.match(enZA.formatCurrency(12500.5), /R|ZAR/);

  const enUS = createI18n("en-US", { currency: "USD" });
  assert.equal(enUS.t("browse.exportExcel"), en.t("browse.exportExcel"));
  assert.match(enUS.formatCurrency(12500.5), /\$|USD/);
  assert.notEqual(enUS.formatCurrency(12500.5), enZA.formatCurrency(12500.5));

  const formatted = en.formatNumber(1234);
  assert.match(formatted, /1[\s\u00a0]?234|1,234/);
});

test("createI18n accepts message overrides", () => {
  const i18n = createI18n("en", {
    overrides: { "browse.exportExcel": "Download workbook" },
  });
  assert.equal(i18n.t("browse.exportExcel"), "Download workbook");
  assert.equal(i18n.t("browse.previous" in enMessages ? "common.previous" : "common.previous"), "Previous");
});

test("createI18n formatters change with locale", () => {
  const en = createI18n("en");
  const de = createI18n("de", { formatLocale: "de-DE" });
  const enNumber = en.formatNumber(1234);
  const deNumber = de.formatNumber(1234);
  assert.match(enNumber, /1[\s\u00a0,]?234/);
  assert.match(deNumber, /1\.234|1[\s\u00a0]234/);
  assert.notEqual(enNumber, deNumber);

  const enDate = en.formatDate("2026-07-20");
  const deDate = de.formatDate("2026-07-20");
  assert.ok(enDate);
  assert.ok(deDate);
  assert.notEqual(enDate, deDate);
});
