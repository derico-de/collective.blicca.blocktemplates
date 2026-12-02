import { describe, expect, it } from 'vitest';

import {
  childBlocks,
  classModifier,
  fromTemplate,
  plainTextOf,
  setPath,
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

describe('a copy of a template', () => {
  it('records the template and holds its nodes as its own region', () => {
    const data = fromTemplate({ blockWidth: 'layout' }, TEMPLATE);
    expect(data.blockWidth).toBe('layout');
    expect(data.template).toEqual({ id: 'gallery-ref-list', title: 'Gallery reference list', UID: 'u-template' });
    expect(data.blocks?.main?.['@type']).toBe('plate');
    expect(data.blocks?.main?.value[0].children).toEqual(HEADING.children);
  });

  it('marks a synced template in the reference, with its address', () => {
    const data = fromTemplate({}, { ...TEMPLATE, synced: true });
    expect(data.template).toMatchObject({ UID: 'u-template', synced: true, '@id': TEMPLATE['@id'] });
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

describe('the child blocks', () => {
  it('are the Plone blocks at any depth, with their path into the data', () => {
    expect(childBlocks([HEADING, COLUMNS])).toEqual([
      { path: 'blocks.main.value.1.children.0.children.0', node: IMAGE },
    ]);
  });
});

describe('setPath', () => {
  it('replaces one value and copies only along the path', () => {
    const data = { blocks: { main: { value: [HEADING, COLUMNS] } }, other: { kept: true } };
    const next = setPath(data, 'blocks.main.value.0', { ...HEADING, id: 'h2' });
    expect(next.blocks.main.value[0].id).toBe('h2');
    expect(next.blocks.main.value[1]).toBe(COLUMNS);
    expect(next.other).toBe(data.other);
    expect(data.blocks.main.value[0]).toBe(HEADING);
  });
});

describe('plainTextOf', () => {
  it('reads unformatted text and refuses formatted text', () => {
    expect(plainTextOf(HEADING)).toBe('Our partners');
    expect(plainTextOf({ type: 'p', children: [{ text: 'a', bold: true }] })).toBeNull();
    expect(plainTextOf({ type: 'p', children: [{ type: 'a', url: '/', children: [{ text: 'x' }] }] })).toBeNull();
  });
});

describe('the class modifier', () => {
  it('reduces a template id the way the server does', () => {
    expect(classModifier('gallery-ref-list')).toBe('gallery-ref-list');
    expect(classModifier('Team Section!')).toBe('team-section');
    expect(classModifier('')).toBe('');
  });
});
