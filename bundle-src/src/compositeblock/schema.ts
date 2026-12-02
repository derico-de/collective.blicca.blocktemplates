/**
 * The sidebar form: the section's own look first, then one fieldset per
 * copied Plone block holding that block's own fields, keyed by their path
 * into the copy, so the form reads and writes them inside the nested node
 * and the widgets never know.
 */
import config from '@plone/registry';
import { getStyleFieldDefinitionsFromRegistry } from '@plone/helpers';

import { COMPOSITE_BLOCK_TYPE, childBlocks, isSynced, nodesOf, type CompositeBlockData, type PlateNode } from './data';
import { childBlockLabels } from './labels';
import { translate } from '../i18n';

// The section's look is the composite block's; a copied block keeps its own other settings.
const SECTION_STYLE_FIELDS = ['blockWidth', 'theme', 'blockStyle'];

type Schema = {
  title?: string;
  fieldsets?: Array<{ id: string; title: string; fields: string[] }>;
  properties?: Record<string, unknown>;
};

const intl = { formatMessage: (message: { defaultMessage?: string }) => message?.defaultMessage ?? '' };

function blockDataOf(node: PlateNode) {
  const { type: _type, children: _children, id: _id, ...data } = node;
  return data;
}

function schemaOf(node: PlateNode): Schema | null {
  const entry = (config as any).blocks?.blocksConfig?.[String(node['@type'])];
  if (!entry?.blockSchema) return null;
  return typeof entry.blockSchema === 'function'
    ? entry.blockSchema({ formData: blockDataOf(node), intl })
    : entry.blockSchema;
}

function hasThemes(data: CompositeBlockData) {
  try {
    const args = { data, blockType: COMPOSITE_BLOCK_TYPE, fieldName: 'theme' };
    return getStyleFieldDefinitionsFromRegistry('theme', args).length > 0;
  } catch {
    return false;
  }
}

function sectionFieldset(data: CompositeBlockData) {
  const properties: Record<string, unknown> = {
    blockWidth: {
      title: translate('compositeblock.field.width'),
      widget: 'width',
      default: 'default',
      styleField: true,
    },
  };
  if (hasThemes(data)) properties.theme = { title: translate('compositeblock.field.theme'), styleField: true };
  return {
    fieldset: { id: 'default', title: translate('compositeblock.fieldset.section'), fields: Object.keys(properties) },
    properties,
  };
}

export function CompositeBlockSchema({ formData = {} }: { formData?: CompositeBlockData } = {}) {
  const section = sectionFieldset(formData);
  const fieldsets = [section.fieldset];
  const properties: Record<string, unknown> = { ...section.properties };
  const nodes = isSynced(formData) ? [] : nodesOf(formData);
  const labels = childBlockLabels(nodes);

  for (const { path, node } of childBlocks(nodes)) {
    const child = schemaOf(node);
    if (!child) continue;
    const names = (child.fieldsets ?? [])
      .flatMap((fieldset) => fieldset.fields ?? [])
      .filter((name) => !SECTION_STYLE_FIELDS.includes(name) && child.properties?.[name]);
    if (!names.length) continue;
    fieldsets.push({ id: path, title: labels[path], fields: names.map((name) => `${path}.${name}`) });
    for (const name of names) properties[`${path}.${name}`] = child.properties![name];
  }

  return {
    title: translate('compositeblock.title'),
    fieldsets,
    properties,
    required: [],
  };
}

export default CompositeBlockSchema;
