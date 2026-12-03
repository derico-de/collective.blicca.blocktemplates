import { jsxs, jsx, Fragment } from "react/jsx-runtime";
import { useState, useMemo, useEffect } from "react";
import { Modal, Dialog, Heading, Button, SearchField, GridList, GridListItem } from "@plone/quanta";
import config from "@plone/registry";
import { getI18n } from "react-i18next";
import { getStyleFieldDefinitionsFromRegistry } from "@plone/helpers";
const COMPOSITE_BLOCK_TYPE = "plone-collective.compositeblock";
const isElement = (node) => typeof node.type === "string";
const newId = () => Math.random().toString(36).slice(2, 12).padEnd(10, "0");
function withFreshIds(nodes) {
  return nodes.map((node) => {
    const copy = { ...node };
    if (isElement(node)) copy.id = newId();
    if (Array.isArray(node.children)) copy.children = withFreshIds(node.children);
    return copy;
  });
}
const isSynced = (data) => Boolean(data.template?.synced);
function fromTemplate(data, template) {
  const { locked: _locked, ...rest } = data;
  const ref = { id: template.id, title: template.title, UID: template.UID };
  const synced = Boolean(template.synced);
  return {
    data: {
      ...rest,
      template: synced ? { ...ref, synced: true, "@id": template["@id"] } : ref,
      ...synced ? { locked: true } : {}
    },
    children: withFreshIds(template.value ?? [])
  };
}
const classModifier = (templateId = "") => templateId.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
const sectionClass = (data) => {
  const modifier = classModifier(data.template?.id);
  return modifier ? `compositeblock compositeblock-${modifier}` : "compositeblock";
};
function CompositeBlockIcon(props) {
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.5",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      focusable: "false",
      ...props,
      children: [
        /* @__PURE__ */ jsx("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", strokeDasharray: "2 2" }),
        /* @__PURE__ */ jsx("path", { d: "M7 7.5h10" }),
        /* @__PURE__ */ jsx("rect", { x: "7", y: "10.5", width: "10", height: "3", rx: "0.5" }),
        /* @__PURE__ */ jsx("rect", { x: "7", y: "15.5", width: "4.5", height: "2.5", rx: "0.5" }),
        /* @__PURE__ */ jsx("rect", { x: "12.5", y: "15.5", width: "4.5", height: "2.5", rx: "0.5" })
      ]
    }
  );
}
const TEMPLATES_SERVICE = "@composite-block-templates";
const siteUrl = () => String(config.settings?.apiPath ?? "").replace(/\/+$/, "");
async function fetchTemplates(fetchImpl = (input, init) => fetch(input, init)) {
  const response = await fetchImpl(`${siteUrl()}/${TEMPLATES_SERVICE}`, {
    headers: { Accept: "application/json" },
    credentials: "same-origin"
  });
  if (!response.ok) throw new Error(`${TEMPLATES_SERVICE} answered ${response.status}`);
  const body = await response.json();
  return Array.isArray(body?.items) ? body.items : [];
}
const compositeblock$1 = { "title": "Block aus Vorlage", "bar": { "template": "Vorlage: {{title}}", "synced": "Synchron mit Vorlage: {{title}}", "edit": "Vorlage bearbeiten" }, "field": { "width": "Blockbreite", "theme": "Theme" }, "fieldset": { "section": "Abschnitt" }, "picker": { "title": "Vorlage wählen", "loading": "Vorlagen werden geladen …", "failed": "Die Vorlagen konnten nicht geladen werden. Laden Sie die Seite neu, um es erneut zu versuchen.", "none": "Es gibt noch keine Kompositblock-Vorlagen.", "folder": "Eine in Blockvorlagen anlegen", "empty": "Diese Vorlage enthält noch keine Blöcke.", "choose": "Vorlage wählen", "search": "Vorlagen durchsuchen", "close": "Schließen", "nomatch": "Keine Vorlage passt zu „{{query}}“.", "synced": "Synchron" }, "reset": { "button": "Auf Vorlage zurücksetzen", "confirm": "Diesen Abschnitt durch die aktuelle Fassung seiner Vorlage ersetzen? Ihre Änderungen darin gehen verloren.", "failed": "Die Vorlage gibt es nicht mehr, oder sie konnte nicht geladen werden.", "yes": "Zurücksetzen", "no": "Abbrechen" } };
const de = {
  compositeblock: compositeblock$1
};
const compositeblock = { "title": "Block from template", "bar": { "template": "Template: {{title}}", "synced": "Synced with template: {{title}}", "edit": "Edit template" }, "field": { "width": "Block width", "theme": "Theme" }, "fieldset": { "section": "Section" }, "picker": { "title": "Choose a template", "loading": "Loading the templates …", "failed": "The templates could not be loaded. Reload the page to try again.", "none": "There are no Composite Block Templates yet.", "folder": "Add one in Block Templates", "empty": "This template has no blocks yet.", "choose": "Choose template", "search": "Search templates", "close": "Close", "nomatch": "No template matches “{{query}}”.", "synced": "Synced" }, "reset": { "button": "Reset to template", "confirm": "Replace this section with the current version of its template? Your changes in it are lost.", "failed": "The template is gone or could not be loaded.", "yes": "Reset", "no": "Cancel" } };
const en = {
  compositeblock
};
const locales = { de, en };
function english(key) {
  const found = key.split(".").reduce((node, part) => node?.[part], en);
  return typeof found === "string" ? found : key;
}
const filledIn = (words, values) => words.replace(/\{\{(\w+)\}\}/g, (slot, name) => values[name] ?? slot);
function translate(key, values = {}) {
  const fallback = filledIn(english(key), values);
  const options = { ...values, defaultValue: fallback, interpolation: { escapeValue: false } };
  return getI18n()?.t(key, options) ?? fallback;
}
const isEmpty = (template) => !template.value?.length;
function matches(template, query) {
  const words = query.trim().toLowerCase();
  return !words || `${template.title} ${template.description ?? ""}`.toLowerCase().includes(words);
}
function useTemplates() {
  const [loaded, setLoaded] = useState({ state: "loading" });
  useEffect(() => {
    let current = true;
    fetchTemplates().then((templates) => current && setLoaded({ state: "loaded", templates })).catch(() => current && setLoaded({ state: "failed" }));
    return () => {
      current = false;
    };
  }, []);
  return loaded;
}
function TemplateCard({ template }) {
  return /* @__PURE__ */ jsxs("div", { className: "compositeblock-card", children: [
    /* @__PURE__ */ jsx("div", { className: "compositeblock-card-image", children: template.image ? /* @__PURE__ */ jsx("img", { src: template.image, alt: "", loading: "lazy" }) : /* @__PURE__ */ jsx(CompositeBlockIcon, {}) }),
    /* @__PURE__ */ jsxs("span", { className: "compositeblock-card-title", children: [
      template.title,
      template.synced && /* @__PURE__ */ jsx("span", { className: "compositeblock-card-synced", children: translate("compositeblock.picker.synced") })
    ] }),
    /* @__PURE__ */ jsx("span", { className: "compositeblock-card-description", children: isEmpty(template) ? translate("compositeblock.picker.empty") : template.description })
  ] });
}
function Chooser({ onClose, onPick }) {
  const loaded = useTemplates();
  const [query, setQuery] = useState("");
  const templates = loaded.state === "loaded" ? loaded.templates : [];
  const shown = useMemo(() => templates.filter((template) => matches(template, query)), [templates, query]);
  const pick = (uid) => {
    const template = templates.find((item) => item.UID === uid);
    if (!template) return;
    onClose();
    onPick(template);
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("header", { className: "compositeblock-dialog-header", children: [
      /* @__PURE__ */ jsx(Heading, { slot: "title", className: "compositeblock-dialog-title", children: translate("compositeblock.picker.title") }),
      /* @__PURE__ */ jsx(Button, { "aria-label": translate("compositeblock.picker.close"), onPress: onClose, children: "×" })
    ] }),
    /* @__PURE__ */ jsx(
      SearchField,
      {
        "aria-label": translate("compositeblock.picker.search"),
        placeholder: translate("compositeblock.picker.search"),
        value: query,
        onChange: setQuery,
        autoFocus: true
      }
    ),
    loaded.state === "loading" && /* @__PURE__ */ jsx("p", { className: "compositeblock-notice", children: translate("compositeblock.picker.loading") }),
    loaded.state === "failed" && /* @__PURE__ */ jsx("p", { className: "compositeblock-notice", children: translate("compositeblock.picker.failed") }),
    loaded.state === "loaded" && templates.length === 0 && /* @__PURE__ */ jsxs("p", { className: "compositeblock-notice", children: [
      translate("compositeblock.picker.none"),
      " ",
      /* @__PURE__ */ jsx("a", { href: `${siteUrl()}/block-templates`, target: "_blank", rel: "noreferrer", children: translate("compositeblock.picker.folder") })
    ] }),
    templates.length > 0 && /* @__PURE__ */ jsx(
      GridList,
      {
        "aria-label": translate("compositeblock.picker.title"),
        layout: "grid",
        className: "compositeblock-dialog-grid",
        items: shown,
        disabledKeys: templates.filter(isEmpty).map((template) => template.UID),
        onAction: pick,
        renderEmptyState: () => /* @__PURE__ */ jsx("p", { className: "compositeblock-notice", children: translate("compositeblock.picker.nomatch", { query }) }),
        children: (template) => /* @__PURE__ */ jsx(GridListItem, { id: template.UID, textValue: template.title, className: "compositeblock-dialog-item", children: /* @__PURE__ */ jsx(TemplateCard, { template }) })
      }
    )
  ] });
}
function TemplateDialog({ isOpen, onOpenChange, onPick }) {
  return /* @__PURE__ */ jsx(Modal, { isDismissable: true, isOpen, onOpenChange, className: "compositeblock-dialog-modal", children: /* @__PURE__ */ jsx(Dialog, { className: "compositeblock-dialog", children: /* @__PURE__ */ jsx(Chooser, { onClose: () => onOpenChange(false), onPick }) }) });
}
const stop$1 = (event) => event.stopPropagation();
function TemplatePicker({ selected, onPick }) {
  const [isOpen, setOpen] = useState(Boolean(selected));
  const [wasSelected, setWasSelected] = useState(Boolean(selected));
  if (Boolean(selected) !== wasSelected) {
    setWasSelected(Boolean(selected));
    if (selected) setOpen(true);
  }
  return /* @__PURE__ */ jsxs("div", { className: "compositeblock-picker", contentEditable: false, onKeyDown: stop$1, children: [
    /* @__PURE__ */ jsx(CompositeBlockIcon, { className: "compositeblock-picker-icon" }),
    /* @__PURE__ */ jsx("span", { className: "compositeblock-picker-label", children: translate("compositeblock.title") }),
    /* @__PURE__ */ jsx("button", { type: "button", className: "compositeblock-picker-choose", onClick: () => setOpen(true), children: translate("compositeblock.picker.choose") }),
    /* @__PURE__ */ jsx(TemplateDialog, { isOpen, onOpenChange: setOpen, onPick })
  ] });
}
const stop = (event) => event.stopPropagation();
function ResetBar({ data, onReset }) {
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const reset = async () => {
    setAsking(false);
    try {
      const template = (await fetchTemplates()).find((item) => item.UID === data.template?.UID);
      if (!template) throw new Error("template gone");
      setFailed(false);
      onReset(template);
    } catch {
      setFailed(true);
    }
  };
  return /* @__PURE__ */ jsxs("div", { className: "compositeblock-bar", contentEditable: false, onKeyDown: stop, children: [
    /* @__PURE__ */ jsx("span", { className: "compositeblock-bar-label", children: translate("compositeblock.bar.template", { title: data.template?.title ?? "" }) }),
    asking ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("span", { className: "compositeblock-bar-question", children: translate("compositeblock.reset.confirm") }),
      /* @__PURE__ */ jsx("button", { type: "button", className: "compositeblock-bar-reset", onClick: reset, children: translate("compositeblock.reset.yes") }),
      /* @__PURE__ */ jsx("button", { type: "button", className: "compositeblock-bar-cancel", onClick: () => setAsking(false), children: translate("compositeblock.reset.no") })
    ] }) : /* @__PURE__ */ jsx("button", { type: "button", className: "compositeblock-bar-ask", onClick: () => setAsking(true), children: translate("compositeblock.reset.button") }),
    failed && /* @__PURE__ */ jsx("span", { className: "compositeblock-notice", children: translate("compositeblock.reset.failed") })
  ] });
}
function SyncedBar({ data }) {
  return /* @__PURE__ */ jsxs("div", { className: "compositeblock-bar", contentEditable: false, onKeyDown: stop, children: [
    /* @__PURE__ */ jsx("span", { className: "compositeblock-bar-label", children: translate("compositeblock.bar.synced", { title: data.template?.title ?? "" }) }),
    data.template?.["@id"] && /* @__PURE__ */ jsx("a", { className: "compositeblock-bar-edit", href: `${data.template["@id"]}/@@aurora-edit`, target: "_blank", rel: "noreferrer", children: translate("compositeblock.bar.edit") })
  ] });
}
function CompositeBlockEdit({
  block = "",
  data = {},
  selected,
  children,
  onChangeBlock,
  onChangeChildren
}) {
  const apply = (template) => {
    const picked = fromTemplate(data, template);
    onChangeBlock?.(block, picked.data);
    onChangeChildren?.(picked.children);
  };
  if (!data.template) {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(TemplatePicker, { selected, onPick: apply }),
      children
    ] });
  }
  return /* @__PURE__ */ jsxs("section", { className: sectionClass(data), children: [
    selected && (isSynced(data) ? /* @__PURE__ */ jsx(SyncedBar, { data }) : /* @__PURE__ */ jsx(ResetBar, { data, onReset: apply })),
    children
  ] });
}
function hasThemes(data) {
  try {
    const args = { data, blockType: COMPOSITE_BLOCK_TYPE, fieldName: "theme" };
    return getStyleFieldDefinitionsFromRegistry("theme", args).length > 0;
  } catch {
    return false;
  }
}
function sectionFieldset(data) {
  const properties = {
    blockWidth: {
      title: translate("compositeblock.field.width"),
      widget: "width",
      default: "default",
      styleField: true
    }
  };
  if (hasThemes(data)) properties.theme = { title: translate("compositeblock.field.theme"), styleField: true };
  return {
    fieldset: { id: "default", title: translate("compositeblock.fieldset.section"), fields: Object.keys(properties) },
    properties
  };
}
function CompositeBlockSchema({ formData = {} } = {}) {
  const section = sectionFieldset(formData);
  return {
    title: translate("compositeblock.title"),
    fieldsets: [section.fieldset],
    properties: section.properties,
    required: []
  };
}
function CompositeBlockView({ data = {}, children }) {
  if (!data.template) return null;
  return /* @__PURE__ */ jsx("section", { className: sectionClass(data), children });
}
const CompositeBlockInfo = {
  id: COMPOSITE_BLOCK_TYPE,
  title: "Block from template",
  description: "A section of blocks from a Composite Block Template",
  edit: CompositeBlockEdit,
  view: CompositeBlockView,
  blockSchema: CompositeBlockSchema,
  icon: CompositeBlockIcon,
  category: "compositeblock",
  blockStyle: true,
  container: true
};
function install(config2) {
  config2.blocks.blocksConfig[COMPOSITE_BLOCK_TYPE] = CompositeBlockInfo;
  return config2;
}
export {
  COMPOSITE_BLOCK_TYPE,
  CompositeBlockEdit,
  CompositeBlockIcon,
  CompositeBlockInfo,
  CompositeBlockSchema,
  CompositeBlockView,
  install as default,
  locales
};
//# sourceMappingURL=compositeblock-block.js.map
