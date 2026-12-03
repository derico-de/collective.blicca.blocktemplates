// The stored block is a container block (editor contract §1.16): its data names the template, its children are the blocks.
export const COMPOSITE_BLOCK_TYPE = 'plone-collective.compositeblock';

export type PlateNode = {
  type?: string;
  id?: string;
  text?: string;
  children?: PlateNode[];
  '@type'?: string;
  [key: string]: unknown;
};

export type TemplateRef = {
  id: string;
  title: string;
  UID: string;
  /** Pages show the template's current blocks; the server serves them and stores none. */
  synced?: boolean;
  '@id'?: string;
};

export type TemplateRecord = TemplateRef & {
  '@id': string;
  description?: string;
  /** The preview scale of the template's lead image, if it has one. */
  image?: string | null;
  synced?: boolean;
  value: PlateNode[];
};

export type CompositeBlockData = Record<string, unknown> & {
  template?: TemplateRef;
  locked?: boolean;
};

const isElement = (node: PlateNode) => typeof node.type === 'string';

const newId = () => Math.random().toString(36).slice(2, 12).padEnd(10, '0');

/** A deep copy whose elements carry new ids, so two copies on one page never share one. */
export function withFreshIds(nodes: PlateNode[]): PlateNode[] {
  return nodes.map((node) => {
    const copy: PlateNode = { ...node };
    if (isElement(node)) copy.id = newId();
    if (Array.isArray(node.children)) copy.children = withFreshIds(node.children);
    return copy;
  });
}

export const isSynced = (data: CompositeBlockData) => Boolean(data.template?.synced);

/** The block's data and children once `template` is picked: a synced one is shown locked, a copied one is the page's own. */
export function fromTemplate(data: CompositeBlockData, template: TemplateRecord) {
  const { locked: _locked, ...rest } = data;
  const ref: TemplateRef = { id: template.id, title: template.title, UID: template.UID };
  const synced = Boolean(template.synced);
  return {
    data: {
      ...rest,
      template: synced ? { ...ref, synced: true, '@id': template['@id'] } : ref,
      ...(synced ? { locked: true } : {}),
    } as CompositeBlockData,
    children: withFreshIds(template.value ?? []),
  };
}

/** `Team Section!` → `team-section`, as the server renders it. */
export const classModifier = (templateId = '') =>
  templateId.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');

export const sectionClass = (data: CompositeBlockData) => {
  const modifier = classModifier(data.template?.id);
  return modifier ? `compositeblock compositeblock-${modifier}` : 'compositeblock';
};
