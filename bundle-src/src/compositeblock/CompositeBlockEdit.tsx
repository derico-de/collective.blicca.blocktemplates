/**
 * The canvas: the picker until a template is chosen, then the copied blocks
 * in a section named after the template, with a bar to reset them to the
 * template while the block is selected.
 */
import { useState, type SyntheticEvent } from 'react';

import {
  REGION_PATH,
  fromTemplate,
  isSynced,
  nodesOf,
  sectionClass,
  setPath,
  type CompositeBlockData,
  type PlateNode,
  type TemplateRecord,
} from './data';
import { childBlockLabels } from './labels';
import Nodes from './Nodes';
import TemplatePicker from './TemplatePicker';
import { fetchTemplates } from './templates';
import { translate } from '../i18n';

export type CompositeBlockEditProps = {
  block?: string;
  data?: CompositeBlockData;
  selected?: boolean;
  onChangeBlock?: (block: string, data: CompositeBlockData) => void;
};

const stop = (event: SyntheticEvent) => event.stopPropagation();

function ResetBar({ data, onReset }: { data: CompositeBlockData; onReset: (t: TemplateRecord) => void }) {
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const reset = async () => {
    setAsking(false);
    try {
      const template = (await fetchTemplates()).find((item) => item.UID === data.template?.UID);
      if (!template) throw new Error('template gone');
      setFailed(false);
      onReset(template);
    } catch {
      setFailed(true);
    }
  };
  return (
    <div className="compositeblock-bar" contentEditable={false} onKeyDown={stop}>
      <span className="compositeblock-bar-label">
        {translate('compositeblock.bar.template', { title: data.template?.title ?? '' })}
      </span>
      {asking ? (
        <>
          <span className="compositeblock-bar-question">{translate('compositeblock.reset.confirm')}</span>
          <button type="button" className="compositeblock-bar-reset" onClick={reset}>
            {translate('compositeblock.reset.yes')}
          </button>
          <button type="button" className="compositeblock-bar-cancel" onClick={() => setAsking(false)}>
            {translate('compositeblock.reset.no')}
          </button>
        </>
      ) : (
        <button type="button" className="compositeblock-bar-ask" onClick={() => setAsking(true)}>
          {translate('compositeblock.reset.button')}
        </button>
      )}
      {failed && <span className="compositeblock-notice">{translate('compositeblock.reset.failed')}</span>}
    </div>
  );
}

function SyncedBar({ data }: { data: CompositeBlockData }) {
  return (
    <div className="compositeblock-bar" contentEditable={false} onKeyDown={stop}>
      <span className="compositeblock-bar-label">
        {translate('compositeblock.bar.synced', { title: data.template?.title ?? '' })}
      </span>
      {data.template?.['@id'] && (
        <a className="compositeblock-bar-edit" href={`${data.template['@id']}/@@aurora-edit`} target="_blank" rel="noreferrer">
          {translate('compositeblock.bar.edit')}
        </a>
      )}
    </div>
  );
}

export function CompositeBlockEdit({ block = '', data = {}, selected, onChangeBlock }: CompositeBlockEditProps) {
  const change = (next: CompositeBlockData) => onChangeBlock?.(block, next);

  if (!data.template) {
    return <TemplatePicker selected={selected} onPick={(template) => change(fromTemplate(data, template))} />;
  }
  const nodes = nodesOf(data);
  if (isSynced(data)) {
    return (
      <section className={sectionClass(data)}>
        {selected && <SyncedBar data={data} />}
        <Nodes nodes={nodes} path={REGION_PATH} />
      </section>
    );
  }
  const onChangeNode = (path: string, node: PlateNode) => change(setPath(data, path, node));
  return (
    <section className={sectionClass(data)}>
      {selected && <ResetBar data={data} onReset={(template) => change(fromTemplate(data, template))} />}
      <Nodes nodes={nodes} path={REGION_PATH} onChangeNode={onChangeNode} labels={childBlockLabels(nodes)} />
    </section>
  );
}

export default CompositeBlockEdit;
