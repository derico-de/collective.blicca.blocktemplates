/** The block against Aurora's own registry, and the committed artifact's hygiene. */
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import config from '@plone/registry';

import install, { CompositeBlockInfo } from '../src/index';
import { UPSTREAM_BLOCKS, installUpstreamRegistry } from './upstream-registry';

const bundlePath = path.resolve(
  import.meta.dirname,
  '../../src/collective/blicca/blocktemplates/static/compositeblock-block.js',
);

describe('install', () => {
  it('adds one well-formed block beside Aurora’s, and returns the config', () => {
    const aurora = installUpstreamRegistry(config as any);
    expect(install(aurora)).toBe(aurora);
    const blocks = (aurora as any).blocks.blocksConfig;
    for (const id of UPSTREAM_BLOCKS) expect(blocks[id]).toBeDefined();
    expect(blocks['plone-collective.compositeblock']).toBe(CompositeBlockInfo);
    expect(typeof CompositeBlockInfo.title).toBe('string');
    expect(typeof CompositeBlockInfo.description).toBe('string');
    expect(typeof CompositeBlockInfo.icon).toBe('function');
  });
});

describe('bundle hygiene', () => {
  const source = readFileSync(bundlePath, 'utf8');
  const PROBE_PATH = path.resolve(import.meta.dirname, '.artifact-probe.mjs');
  afterAll(() => rmSync(PROBE_PATH, { force: true }));

  it('imports only promised modules', () => {
    const imported = [
      ...new Set(
        [...source.matchAll(/(?:^|\n)\s*import[^'"\n]*["']([^"']+)["']/g)].map((m) => m[1]),
      ),
    ].sort();
    expect(imported).toEqual([
      '@plone/helpers',
      '@plone/quanta',
      '@plone/registry',
      'react',
      'react-i18next',
      'react/jsx-runtime',
    ]);
  });

  it('ships its stylesheet scope-wrapped to the three roots', () => {
    const css = readFileSync(bundlePath.replace(/\.js$/, '.css'), 'utf8');
    expect(css.trimStart().startsWith('@scope (.aurora-editor, .aurora-editor-portal, .aurora-blocks')).toBe(true);
  });

  it('is importable as a plain ESM module whose default export installs', async () => {
    writeFileSync(PROBE_PATH, source.replace(/\/\/# sourceMappingURL=.*/g, ''));
    const specifier = './.artifact-probe.mjs';
    const built: any = await import(/* @vite-ignore */ specifier);
    const probe: any = { blocks: { blocksConfig: {} } };
    expect(built.default(probe)).toBe(probe);
    expect(probe.blocks.blocksConfig['plone-collective.compositeblock']).toMatchObject({
      id: 'plone-collective.compositeblock',
      blockStyle: true,
    });
  });
});
