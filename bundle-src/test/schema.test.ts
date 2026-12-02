import { describe, expect, it } from 'vitest';
import config from '@plone/registry';

import { fromTemplate } from '../src/compositeblock/data';
import CompositeBlockSchema from '../src/compositeblock/schema';
import { installUpstreamRegistry } from './upstream-registry';

const aurora = installUpstreamRegistry(config as any);

// Upstream Aurora's teaser brings fields of its own; its image block gets them only from Blicca.
const teaser = (id: string) => ({ type: 'ploneBlock', '@type': 'teaser', id, href: [], children: [{ text: '' }] });
const HEADING = { type: 'h3', id: 'h1', children: [{ text: 'Our partners' }] };
const withNodes = (value: any[]) =>
  fromTemplate({}, { '@id': '', UID: 'u', id: 't', title: 'T', value });

describe('the section fieldset', () => {
  it('offers the width as a style field and leaves the Style control to the editor', () => {
    const schema = CompositeBlockSchema();
    expect(schema.fieldsets[0].fields).toContain('blockWidth');
    expect((schema.properties as any).blockWidth).toMatchObject({ widget: 'width', styleField: true });
    expect(schema.properties).not.toHaveProperty('blockStyle');
  });
});

describe('the child fieldsets', () => {
  it('hold each copied block’s own fields, addressed into the copy', () => {
    const formData = withNodes([HEADING, teaser('i1'), teaser('i2')]);
    const schema = CompositeBlockSchema({ formData });
    const teaserEntry = aurora.blocks.blocksConfig.teaser as any;
    const own = teaserEntry.blockSchema({ formData: {} }).properties;
    const [, first, second] = schema.fieldsets;
    expect(first.title).toBe(`${teaserEntry.title} 1`);
    expect(second.title).toBe(`${teaserEntry.title} 2`);
    expect(first.fields.every((field: string) => field.startsWith('blocks.main.value.1.'))).toBe(true);
    const field = first.fields[0];
    expect((schema.properties as any)[field]).toEqual(own[field.split('.').pop()!]);
  });

  it('leave the section’s look to the composite block', () => {
    const schema = CompositeBlockSchema({ formData: withNodes([teaser('i1')]) });
    const childFields = schema.fieldsets.slice(1).flatMap((fieldset) => fieldset.fields);
    expect(childFields.some((field: string) => /\.(blockWidth|theme|blockStyle)$/.test(field))).toBe(false);
  });

  it('skip a block type this editor does not know', () => {
    const unknown = { ...teaser('x1'), '@type': 'gone' };
    expect(CompositeBlockSchema({ formData: withNodes([unknown]) }).fieldsets).toHaveLength(1);
  });
});

describe('a synced block', () => {
  it('offers only the section look: its blocks are the template’s', () => {
    const formData = fromTemplate({}, { '@id': '', UID: 'u', id: 't', title: 'T', synced: true, value: [teaser('i1')] });
    expect(CompositeBlockSchema({ formData }).fieldsets.map((fieldset) => fieldset.id)).toEqual(['default']);
  });
});
