// The template chooser, built from the editor's shared Quanta dialog parts; a template without blocks cannot be picked.
import { useEffect, useMemo, useState } from 'react';
import { Button, Dialog, GridList, GridListItem, Heading, Modal, SearchField } from '@plone/quanta';

import type { TemplateRecord } from './data';
import CompositeBlockIcon from './CompositeBlockIcon';
import { fetchTemplates, siteUrl } from './templates';
import { translate } from '../i18n';

type Loaded =
  | { state: 'loading' }
  | { state: 'failed' }
  | { state: 'loaded'; templates: TemplateRecord[] };

const isEmpty = (template: TemplateRecord) => !template.value?.length;

function matches(template: TemplateRecord, query: string) {
  const words = query.trim().toLowerCase();
  return !words || `${template.title} ${template.description ?? ''}`.toLowerCase().includes(words);
}

function useTemplates() {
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
  return loaded;
}

function TemplateCard({ template }: { template: TemplateRecord }) {
  return (
    <div className="compositeblock-card">
      <div className="compositeblock-card-image">
        {template.image ? <img src={template.image} alt="" loading="lazy" /> : <CompositeBlockIcon />}
      </div>
      <span className="compositeblock-card-title">
        {template.title}
        {template.synced && <span className="compositeblock-card-synced">{translate('compositeblock.picker.synced')}</span>}
      </span>
      <span className="compositeblock-card-description">
        {isEmpty(template) ? translate('compositeblock.picker.empty') : template.description}
      </span>
    </div>
  );
}

type TemplateDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onPick: (template: TemplateRecord) => void;
};

/** The dialog's content, mounted while it is open: each opening loads afresh, with an empty search. */
function Chooser({ onClose, onPick }: { onClose: () => void; onPick: (template: TemplateRecord) => void }) {
  const loaded = useTemplates();
  const [query, setQuery] = useState('');
  const templates = loaded.state === 'loaded' ? loaded.templates : [];
  const shown = useMemo(() => templates.filter((template) => matches(template, query)), [templates, query]);
  const pick = (uid: unknown) => {
    const template = templates.find((item) => item.UID === uid);
    if (!template) return;
    onClose();
    onPick(template);
  };

  return (
    <>
      <header className="compositeblock-dialog-header">
        <Heading slot="title" className="compositeblock-dialog-title">
          {translate('compositeblock.picker.title')}
        </Heading>
        <Button aria-label={translate('compositeblock.picker.close')} onPress={onClose}>
          ×
        </Button>
      </header>
      <SearchField
        aria-label={translate('compositeblock.picker.search')}
        placeholder={translate('compositeblock.picker.search')}
        value={query}
        onChange={setQuery}
        autoFocus
      />
      {loaded.state === 'loading' && (
        <p className="compositeblock-notice">{translate('compositeblock.picker.loading')}</p>
      )}
      {loaded.state === 'failed' && (
        <p className="compositeblock-notice">{translate('compositeblock.picker.failed')}</p>
      )}
      {loaded.state === 'loaded' && templates.length === 0 && (
        <p className="compositeblock-notice">
          {translate('compositeblock.picker.none')}{' '}
          <a href={`${siteUrl()}/block-templates`} target="_blank" rel="noreferrer">
            {translate('compositeblock.picker.folder')}
          </a>
        </p>
      )}
      {templates.length > 0 && (
        <GridList
          aria-label={translate('compositeblock.picker.title')}
          layout="grid"
          className="compositeblock-dialog-grid"
          items={shown}
          disabledKeys={templates.filter(isEmpty).map((template) => template.UID)}
          onAction={pick}
          renderEmptyState={() => (
            <p className="compositeblock-notice">{translate('compositeblock.picker.nomatch', { query })}</p>
          )}
        >
          {(template) => (
            <GridListItem id={template.UID} textValue={template.title} className="compositeblock-dialog-item">
              <TemplateCard template={template} />
            </GridListItem>
          )}
        </GridList>
      )}
    </>
  );
}

export function TemplateDialog({ isOpen, onOpenChange, onPick }: TemplateDialogProps) {
  return (
    <Modal isDismissable isOpen={isOpen} onOpenChange={onOpenChange} className="compositeblock-dialog-modal">
      <Dialog className="compositeblock-dialog">
        <Chooser onClose={() => onOpenChange(false)} onPick={onPick} />
      </Dialog>
    </Modal>
  );
}

export default TemplateDialog;
