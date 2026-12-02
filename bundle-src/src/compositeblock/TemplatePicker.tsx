// Until it has a template the block shows one button; the dialog also opens when the block becomes selected, as on insert.
import { useState, type SyntheticEvent } from 'react';

import type { TemplateRecord } from './data';
import CompositeBlockIcon from './CompositeBlockIcon';
import TemplateDialog from './TemplateDialog';
import { translate } from '../i18n';

const stop = (event: SyntheticEvent) => event.stopPropagation();

type TemplatePickerProps = {
  selected?: boolean;
  onPick: (template: TemplateRecord) => void;
};

export function TemplatePicker({ selected, onPick }: TemplatePickerProps) {
  const [isOpen, setOpen] = useState(Boolean(selected));
  const [wasSelected, setWasSelected] = useState(Boolean(selected));
  if (Boolean(selected) !== wasSelected) {
    setWasSelected(Boolean(selected));
    if (selected) setOpen(true);
  }

  return (
    <div className="compositeblock-picker" contentEditable={false} onKeyDown={stop}>
      <CompositeBlockIcon className="compositeblock-picker-icon" />
      <span className="compositeblock-picker-label">{translate('compositeblock.title')}</span>
      <button type="button" className="compositeblock-picker-choose" onClick={() => setOpen(true)}>
        {translate('compositeblock.picker.choose')}
      </button>
      <TemplateDialog isOpen={isOpen} onOpenChange={setOpen} onPick={onPick} />
    </div>
  );
}

export default TemplatePicker;
