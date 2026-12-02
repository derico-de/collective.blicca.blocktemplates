/**
 * What a new composite block shows: the templates to copy from. Buttons in a
 * void block keep their keys to themselves, or the editor takes them.
 */
import { useEffect, useState, type SyntheticEvent } from 'react';

import type { TemplateRecord } from './data';
import { fetchTemplates, siteUrl } from './templates';
import { translate } from '../i18n';

type Loaded =
  | { state: 'loading' }
  | { state: 'failed' }
  | { state: 'loaded'; templates: TemplateRecord[] };

const stop = (event: SyntheticEvent) => event.stopPropagation();

export function TemplatePicker({ onPick }: { onPick: (template: TemplateRecord) => void }) {
  const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' });

  useEffect(() => {
    let current = true;
    fetchTemplates()
      .then((templates) => current && setLoaded({ state: 'loaded', templates }))
      .catch(() => current && setLoaded({ state: 'failed' }));
    return () => {
      current = false;
    };
  }, []);

  return (
    <div className="compositeblock-picker" contentEditable={false} onKeyDown={stop}>
      <p className="compositeblock-picker-title">{translate('compositeblock.picker.title')}</p>
      {loaded.state === 'loading' && (
        <p className="compositeblock-notice">{translate('compositeblock.picker.loading')}</p>
      )}
      {loaded.state === 'failed' && (
        <p className="compositeblock-notice">{translate('compositeblock.picker.failed')}</p>
      )}
      {loaded.state === 'loaded' && loaded.templates.length === 0 && (
        <p className="compositeblock-notice">
          {translate('compositeblock.picker.none')}{' '}
          <a href={`${siteUrl()}/block-templates`} target="_blank" rel="noreferrer">
            {translate('compositeblock.picker.folder')}
          </a>
        </p>
      )}
      {loaded.state === 'loaded' && loaded.templates.length > 0 && (
        <ul className="compositeblock-picker-list">
          {loaded.templates.map((template) => {
            const empty = !template.value?.length;
            return (
              <li key={template.UID}>
                <button
                  type="button"
                  className="compositeblock-picker-item"
                  disabled={empty}
                  onClick={() => onPick(template)}
                >
                  <span className="compositeblock-picker-item-title">{template.title}</span>
                  <span className="compositeblock-picker-item-description">
                    {empty ? translate('compositeblock.picker.empty') : template.description}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default TemplatePicker;
