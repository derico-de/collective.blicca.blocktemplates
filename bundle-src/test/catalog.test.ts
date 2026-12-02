/** Every word the block shows has an English and a German entry. */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { locales } from '../src/i18n';

type Catalog = Record<string, unknown>;

/** The dotted keys of a nested catalog: `{ a: { b: 'x' } }` gives `['a.b']`. */
const keysOf = (catalog: Catalog, prefix = ''): string[] =>
  Object.entries(catalog).flatMap(([name, value]) =>
    typeof value === 'string' ? [prefix + name] : keysOf(value as Catalog, `${prefix}${name}.`),
  );

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? sourceFiles(path.join(dir, entry.name))
      : /\.tsx?$/.test(entry.name)
        ? [path.join(dir, entry.name)]
        : [],
  );
}

const usedKeys = sourceFiles(path.resolve(import.meta.dirname, '../src')).flatMap((file) =>
  [...readFileSync(file, 'utf8').matchAll(/translate\(\s*'([^']+)'/g)].map((match) => match[1]),
);

describe('the catalogs', () => {
  it('have the same keys in English and German', () => {
    expect(keysOf(locales.de).sort()).toEqual(keysOf(locales.en).sort());
  });

  it('hold every key the source looks up', () => {
    expect(usedKeys.length).toBeGreaterThan(0);
    const known = new Set(keysOf(locales.en));
    expect(usedKeys.filter((key) => !known.has(key))).toEqual([]);
  });
});
