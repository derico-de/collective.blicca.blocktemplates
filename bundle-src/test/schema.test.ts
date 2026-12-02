import { describe, expect, it } from 'vitest';

import CompositeBlockSchema from '../src/compositeblock/schema';

describe('the section fieldset', () => {
  it('offers the width as a style field and leaves the Style control to the editor', () => {
    const schema = CompositeBlockSchema();
    expect(schema.fieldsets[0].fields).toContain('blockWidth');
    expect((schema.properties as any).blockWidth).toMatchObject({ widget: 'width', styleField: true });
    expect(schema.properties).not.toHaveProperty('blockStyle');
  });
});

describe('the form', () => {
  it('offers only the section look: the blocks it holds open their own settings', () => {
    expect(CompositeBlockSchema().fieldsets.map((fieldset) => fieldset.id)).toEqual(['default']);
  });
});
