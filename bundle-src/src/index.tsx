// The composite block's Aurora half: a container block (contract §1.16) with the Style control (§1.12).
import { COMPOSITE_BLOCK_TYPE } from './compositeblock/data';
import CompositeBlockEdit from './compositeblock/CompositeBlockEdit';
import CompositeBlockIcon from './compositeblock/CompositeBlockIcon';
import CompositeBlockSchema from './compositeblock/schema';
import CompositeBlockView from './compositeblock/CompositeBlockView';
import './styles.css';

export const CompositeBlockInfo = {
  id: COMPOSITE_BLOCK_TYPE,
  title: 'Block from template',
  description: 'A section of blocks from a Composite Block Template',
  edit: CompositeBlockEdit,
  view: CompositeBlockView,
  blockSchema: CompositeBlockSchema,
  icon: CompositeBlockIcon,
  category: 'compositeblock',
  blockStyle: true,
  container: true,
};

export default function install(config: any) {
  config.blocks.blocksConfig[COMPOSITE_BLOCK_TYPE] = CompositeBlockInfo;
  return config;
}

export {
  COMPOSITE_BLOCK_TYPE,
  CompositeBlockEdit,
  CompositeBlockIcon,
  CompositeBlockSchema,
  CompositeBlockView,
};
// The editor merges these into its catalog (block add-on contract §1.14).
export { locales } from './i18n';
