/** The public rendering in Aurora proper; Blicca renders it on the server. */
import { REGION_PATH, nodesOf, sectionClass, type CompositeBlockData } from './data';
import Nodes from './Nodes';

export function CompositeBlockView({ data = {} }: { data?: CompositeBlockData }) {
  const nodes = nodesOf(data);
  if (!nodes.length) return null;
  return (
    <section className={sectionClass(data)}>
      <Nodes nodes={nodes} path={REGION_PATH} />
    </section>
  );
}

export default CompositeBlockView;
