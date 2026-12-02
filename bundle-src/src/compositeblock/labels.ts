/**
 * The name of each copied Plone block, shared by its sidebar fieldset and
 * its label on the canvas: the block type's title, numbered per title.
 */
import config from '@plone/registry';

import { childBlocks, type PlateNode } from './data';
import { translate } from '../i18n';

export function blockTitleOf(node: PlateNode) {
  const title = (config as any).blocks?.blocksConfig?.[String(node['@type'])]?.title;
  return typeof title === 'string' ? title : String(node['@type']);
}

/** `[h3, teaser, teaser]` → `{'blocks.main.value.1': 'Teaser 1', 'blocks.main.value.2': 'Teaser 2'}` */
export function childBlockLabels(nodes: PlateNode[]): Record<string, string> {
  const seen: Record<string, number> = {};
  return Object.fromEntries(
    childBlocks(nodes).map(({ path, node }) => {
      const title = blockTitleOf(node);
      seen[title] = (seen[title] ?? 0) + 1;
      return [path, translate('compositeblock.fieldset.child', { title, number: String(seen[title]) })];
    }),
  );
}
