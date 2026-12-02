// The public rendering in Aurora proper, around the blocks it is given; Blicca renders it on the server.
import type { ReactNode } from 'react';

import { sectionClass, type CompositeBlockData } from './data';

export function CompositeBlockView({ data = {}, children }: { data?: CompositeBlockData; children?: ReactNode }) {
  if (!data.template) return null;
  return <section className={sectionClass(data)}>{children}</section>;
}

export default CompositeBlockView;
