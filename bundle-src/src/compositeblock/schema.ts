// The sidebar form: the section's own look. The blocks it holds open their own settings.
import { getStyleFieldDefinitionsFromRegistry } from '@plone/helpers';

import { COMPOSITE_BLOCK_TYPE, type CompositeBlockData } from './data';
import { translate } from '../i18n';

function hasThemes(data: CompositeBlockData) {
  try {
    const args = { data, blockType: COMPOSITE_BLOCK_TYPE, fieldName: 'theme' };
    return getStyleFieldDefinitionsFromRegistry('theme', args).length > 0;
  } catch {
    return false;
  }
}

function sectionFieldset(data: CompositeBlockData) {
  const properties: Record<string, unknown> = {
    blockWidth: {
      title: translate('compositeblock.field.width'),
      widget: 'width',
      default: 'default',
      styleField: true,
    },
  };
  if (hasThemes(data)) properties.theme = { title: translate('compositeblock.field.theme'), styleField: true };
  return {
    fieldset: { id: 'default', title: translate('compositeblock.fieldset.section'), fields: Object.keys(properties) },
    properties,
  };
}

export function CompositeBlockSchema({ formData = {} }: { formData?: CompositeBlockData } = {}) {
  const section = sectionFieldset(formData);
  return {
    title: translate('compositeblock.title'),
    fieldsets: [section.fieldset],
    properties: section.properties,
    required: [],
  };
}

export default CompositeBlockSchema;
