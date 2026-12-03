import { describe, expect, it } from 'vitest';

import {
  classModifier,
  fromTemplate,
  withFreshIds,
  type TemplateRecord,
} from '../src/compositeblock/data';

const IMAGE = { type: 'ploneBlock', '@type': 'image', id: 'i1', url: 'resolveuid/u1', children: [{ text: '' }] };
const HEADING = { type: 'h3', id: 'h1', children: [{ text: 'Our partners' }] };
const COLUMNS = {
  type: 'column_group',
  id: 'g1',
  children: [{ type: 'column', id: 'c1', children: [IMAGE] }],
};

const TEMPLATE: TemplateRecord = {
  '@id': 'http://site/block-templates/gallery-ref-list',
  UID: 'u-template',
  id: 'gallery-ref-list',
  title: 'Gallery reference list',
  value: [HEADING, COLUMNS],
};

describe('a picked template', () => {
  it('names the template in the data and gives the blocks as children', () => {
    const { data, children } = fromTemplate({ blockWidth: 'layout' }, TEMPLATE);
    expect(data).toEqual({ blockWidth: 'layout', template: { id: 'gallery-ref-list', title: 'Gallery reference list', UID: 'u-template' } });
    expect(children[0].children).toEqual(HEADING.children);
  });

  it('locks a synced template, and says where to edit it', () => {
    const { data } = fromTemplate({}, { ...TEMPLATE, synced: true });
    expect(data.template).toMatchObject({ UID: 'u-template', synced: true, '@id': TEMPLATE['@id'] });
    expect(data.locked).toBe(true);
  });

  it('unlocks a block that turns to a copied template', () => {
    expect(fromTemplate({ locked: true }, TEMPLATE).data).not.toHaveProperty('locked');
  });

  it('gives every element a new id and leaves the template untouched', () => {
    const [heading, group] = withFreshIds(TEMPLATE.value);
    const image = group.children![0].children![0];
    expect([heading.id, group.id, image.id]).not.toContain('h1');
    expect(new Set([heading.id, group.id, image.id]).size).toBe(3);
    expect(image.url).toBe('resolveuid/u1');
    expect(image.children).toEqual([{ text: '' }]);
    expect(IMAGE.id).toBe('i1');
  });
});

describe('the class modifier', () => {
  it('reduces a template id the way the server does', () => {
    expect(classModifier('gallery-ref-list')).toBe('gallery-ref-list');
    expect(classModifier('Team Section!')).toBe('team-section');
    expect(classModifier('')).toBe('');
  });
});
