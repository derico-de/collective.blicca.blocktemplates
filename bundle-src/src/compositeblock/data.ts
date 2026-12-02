/**
 * The stored block: the template it came from, and a copy of the template's
 * top-level Plate nodes as a region of its own, `blocks.main`. restapi's
 * nested-blocks visitor walks that region, so the copied blocks get their
 * transformers on save and load like the page's own.
 */
export const COMPOSITE_BLOCK_TYPE = 'plone-collective.compositeblock';
export const PLONE_BLOCK = 'ploneBlock';
export const REGION_PATH = 'blocks.main.value';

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
  /** Pages show the template's current blocks; the server serves them and stores no copy. */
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
  blocks?: { main?: { '@type': 'plate'; value: PlateNode[] } };
};

export const isSynced = (data: CompositeBlockData) => Boolean(data.template?.synced);

export const nodesOf = (data: CompositeBlockData): PlateNode[] =>
  Array.isArray(data.blocks?.main?.value) ? data.blocks!.main!.value : [];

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

export function fromTemplate(data: CompositeBlockData, template: TemplateRecord): CompositeBlockData {
  return {
    ...data,
    template: {
      id: template.id,
      title: template.title,
      UID: template.UID,
      ...(template.synced ? { synced: true, '@id': template['@id'] } : {}),
    },
    blocks: { main: { '@type': 'plate', value: withFreshIds(template.value ?? []) } },
  };
}

export type ChildBlock = { path: string; node: PlateNode };

/** The Plone blocks among the nodes at any depth, each with its path into the block's data. */
export function childBlocks(nodes: PlateNode[], base = REGION_PATH): ChildBlock[] {
  return nodes.flatMap((node, index) => {
    const path = `${base}.${index}`;
    if (node.type === PLONE_BLOCK) return [{ path, node }];
    return Array.isArray(node.children) ? childBlocks(node.children, `${path}.children`) : [];
  });
}

/** `{a: [{b: 1}]}`, `a.0.b`, `2` → `{a: [{b: 2}]}`; copies along the path, shares the rest. */
export function setPath<T>(source: T, path: string, value: unknown): T {
  const [head, ...rest] = path.split('.');
  const container: any = Array.isArray(source) ? [...source] : { ...(source as object) };
  container[head] = rest.length ? setPath(container[head] ?? {}, rest.join('.'), value) : value;
  return container;
}

/** The text of an element whose children are unformatted text leaves only; else null. */
export function plainTextOf(node: PlateNode): string | null {
  const leaves = node.children ?? [];
  const plain = leaves.every(
    (leaf) => !isElement(leaf) && Object.keys(leaf).every((key) => key === 'text'),
  );
  return plain ? leaves.map((leaf) => leaf.text ?? '').join('') : null;
}

export const TEXT_ELEMENTS = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote'];

/** `Team Section!` → `team-section`, as the server renders it. */
export const classModifier = (templateId = '') =>
  templateId.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');

export const sectionClass = (data: CompositeBlockData) => {
  const modifier = classModifier(data.template?.id);
  return modifier ? `compositeblock compositeblock-${modifier}` : 'compositeblock';
};
