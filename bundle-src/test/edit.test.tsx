import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import config from '@plone/registry';

import { fromTemplate, type CompositeBlockData, type TemplateRecord } from '../src/compositeblock/data';
import CompositeBlockEdit from '../src/compositeblock/CompositeBlockEdit';
import CompositeBlockView from '../src/compositeblock/CompositeBlockView';
import CompositeBlockSchema from '../src/compositeblock/schema';
import { installUpstreamRegistry } from './upstream-registry';

beforeAll(() => {
  installUpstreamRegistry(config as any);
  (config as any).settings.apiPath = 'http://site/Plone';
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const HEADING = { type: 'h3', id: 'h1', children: [{ text: 'Our partners' }] };
const BOLD = { type: 'p', id: 'p1', children: [{ text: 'Bold words', bold: true }] };
const TEMPLATE: TemplateRecord = {
  '@id': 'http://site/Plone/block-templates/gallery-ref-list',
  UID: 'u-gallery',
  id: 'gallery-ref-list',
  title: 'Gallery reference list',
  description: 'Heading, text and gallery',
  value: [HEADING, BOLD],
};
const EMPTY: TemplateRecord = { ...TEMPLATE, UID: 'u-empty', id: 'empty', title: 'Empty', value: [] };

function serve(items: TemplateRecord[]) {
  const fetchMock = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ items }) }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('a new block', () => {
  const dialog = () => screen.findByRole('dialog');
  const card = async (title: string) => within(await dialog()).findByRole('row', { name: new RegExp(title) });

  it('opens the template dialog once selected and copies the template picked', async () => {
    const fetchMock = serve([TEMPLATE, EMPTY]);
    const onChangeBlock = vi.fn();
    render(<CompositeBlockEdit block="b1" data={{ blockWidth: 'layout' }} selected onChangeBlock={onChangeBlock} />);
    await userEvent.click(await card('Gallery reference list'));
    expect(fetchMock).toHaveBeenCalledWith(
      'http://site/Plone/@composite-block-templates',
      expect.objectContaining({ credentials: 'same-origin' }),
    );
    const [id, data] = onChangeBlock.mock.calls[0];
    expect(id).toBe('b1');
    expect(data.blockWidth).toBe('layout');
    expect(data.template.UID).toBe('u-gallery');
    expect(data.blocks.main.value.map((node: any) => node.children)).toEqual([HEADING.children, BOLD.children]);
  });

  it('keeps the dialog closed until selected, and one button opens it', async () => {
    serve([TEMPLATE]);
    render(<CompositeBlockEdit block="b1" />);
    expect(screen.queryByRole('dialog')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Choose template' }));
    expect(await dialog()).toBeTruthy();
  });

  it('stays closed while the block stays selected, and opens again on the next selection', async () => {
    serve([TEMPLATE]);
    const { rerender } = render(<CompositeBlockEdit block="b1" selected />);
    await userEvent.click(within(await dialog()).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    rerender(<CompositeBlockEdit block="b1" selected data={{}} />);
    expect(screen.queryByRole('dialog')).toBeNull();
    rerender(<CompositeBlockEdit block="b1" />);
    rerender(<CompositeBlockEdit block="b1" selected />);
    expect(await dialog()).toBeTruthy();
  });

  it('shows each template with its image, or the block icon without one', async () => {
    serve([{ ...TEMPLATE, image: 'http://site/Plone/block-templates/gallery-ref-list/@@images/image/preview' }, EMPTY]);
    render(<CompositeBlockEdit block="b1" selected />);
    const withImage = await card('Gallery reference list');
    expect(withImage.querySelector('img')?.getAttribute('src')).toBe(
      'http://site/Plone/block-templates/gallery-ref-list/@@images/image/preview',
    );
    expect((await card('Empty')).querySelector('img')).toBeNull();
    expect((await card('Empty')).querySelector('svg')).toBeTruthy();
  });

  it('finds templates by title and description', async () => {
    serve([TEMPLATE, { ...EMPTY, UID: 'u-cta', id: 'cta', title: 'Call to action', description: 'A button band', value: [HEADING] }]);
    render(<CompositeBlockEdit block="b1" selected />);
    await card('Call to action');
    await userEvent.type(within(await dialog()).getByRole('searchbox'), 'band');
    await waitFor(() => expect(within(screen.getByRole('dialog')).queryAllByRole('row')).toHaveLength(1));
    expect(await card('Call to action')).toBeTruthy();
  });

  it('opens again with an empty search', async () => {
    serve([TEMPLATE]);
    render(<CompositeBlockEdit block="b1" selected />);
    await userEvent.type(within(await dialog()).getByRole('searchbox'), 'band');
    await userEvent.click(within(await dialog()).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await userEvent.click(screen.getByRole('button', { name: 'Choose template' }));
    expect((within(await dialog()).getByRole('searchbox') as HTMLInputElement).value).toBe('');
  });

  it('offers a template without blocks, but not for picking', async () => {
    serve([EMPTY]);
    const onChangeBlock = vi.fn();
    render(<CompositeBlockEdit block="b1" selected onChangeBlock={onChangeBlock} />);
    const empty = await card('Empty');
    expect(empty.getAttribute('aria-disabled')).toBe('true');
    await userEvent.click(empty);
    expect(onChangeBlock).not.toHaveBeenCalled();
  });

  it('points to the template folder while there is no template', async () => {
    serve([]);
    render(<CompositeBlockEdit block="b1" selected />);
    expect((await within(await dialog()).findByText('Add one in Block Templates')).getAttribute('href')).toBe(
      'http://site/Plone/block-templates',
    );
  });

  it('says so when the templates cannot be loaded', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: false, status: 500, json: async () => null }));
    render(<CompositeBlockEdit block="b1" selected />);
    expect(await within(await dialog()).findByText(/could not be loaded/)).toBeTruthy();
  });
});

describe('a copied block', () => {
  const data = fromTemplate({}, TEMPLATE);

  it('renders in a section named after its template', () => {
    const { container } = render(<CompositeBlockEdit block="b1" data={data} />);
    expect(container.querySelector('section.compositeblock.compositeblock-gallery-ref-list')).toBeTruthy();
  });

  it('types unformatted text in place, into the copied node', () => {
    const onChangeBlock = vi.fn();
    const { getAllByLabelText } = render(
      <CompositeBlockEdit block="b1" data={data} onChangeBlock={onChangeBlock} />,
    );
    const [field] = getAllByLabelText('Text');
    fireEvent.change(field, { target: { value: 'Typed' } });
    const next = onChangeBlock.mock.calls[0][1];
    expect(next.blocks.main.value[0]).toMatchObject({ type: 'h3', children: [{ text: 'Typed' }] });
    expect(next.blocks.main.value[1]).toBe(data.blocks!.main!.value[1]);
  });

  it('draws formatted text as it is, without a field', () => {
    const { container, getAllByLabelText } = render(<CompositeBlockEdit block="b1" data={data} />);
    expect(getAllByLabelText('Text')).toHaveLength(1);
    expect(container.querySelector('.block-p > p > strong')?.textContent).toBe('Bold words');
  });

  it('shows the reset bar only while selected', () => {
    const { container, rerender } = render(<CompositeBlockEdit block="b1" data={data} />);
    expect(container.querySelector('.compositeblock-bar')).toBeNull();
    rerender(<CompositeBlockEdit block="b1" data={data} selected />);
    expect(container.querySelector('.compositeblock-bar')?.textContent).toContain('Gallery reference list');
  });

  it('resets to the current template after asking in the bar', async () => {
    serve([{ ...TEMPLATE, value: [{ ...HEADING, children: [{ text: 'New heading' }] }] }]);
    const onChangeBlock = vi.fn();
    const { getByText } = render(
      <CompositeBlockEdit block="b1" data={{ ...data, blockStyle: 'feature' }} selected onChangeBlock={onChangeBlock} />,
    );
    fireEvent.click(getByText('Reset to template'));
    expect(getByText(/Your changes in it are lost/)).toBeTruthy();
    fireEvent.click(getByText('Reset'));
    await waitFor(() => expect(onChangeBlock).toHaveBeenCalled());
    const next = onChangeBlock.mock.calls[0][1];
    expect(next.blockStyle).toBe('feature');
    expect(next.blocks.main.value).toHaveLength(1);
    expect(next.blocks.main.value[0].children).toEqual([{ text: 'New heading' }]);
  });

  it('keeps its blocks when the reset is cancelled', () => {
    const fetchMock = serve([TEMPLATE]);
    const { getByText, queryByText } = render(<CompositeBlockEdit block="b1" data={data} selected />);
    fireEvent.click(getByText('Reset to template'));
    fireEvent.click(getByText('Cancel'));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(queryByText(/Your changes in it are lost/)).toBeNull();
    expect(getByText('Reset to template')).toBeTruthy();
  });
});

describe('a synced block', () => {
  const data = fromTemplate({}, { ...TEMPLATE, synced: true });

  it('shows the template blocks without fields to type in', () => {
    const { container } = render(<CompositeBlockEdit block="b1" data={data} onChangeBlock={vi.fn()} />);
    expect(container.querySelector('textarea')).toBeNull();
    expect(container.querySelector('h3')?.textContent).toBe('Our partners');
  });

  it('says so while selected and links to the template instead of a reset', () => {
    const { getByRole, queryByText } = render(<CompositeBlockEdit block="b1" data={data} selected />);
    expect(getByRole('link', { name: 'Edit template' }).getAttribute('href')).toBe(
      'http://site/Plone/block-templates/gallery-ref-list/@@aurora-edit',
    );
    expect(queryByText('Reset to template')).toBeNull();
    expect(queryByText(/Synced with template: Gallery reference list/)).toBeTruthy();
  });
});

describe('the template dialog', () => {
  it('marks the templates that keep pages in sync', async () => {
    serve([{ ...TEMPLATE, synced: true }, { ...EMPTY, value: [HEADING] }]);
    render(<CompositeBlockEdit block="b1" selected />);
    const shown = within(await screen.findByRole('dialog'));
    await waitFor(() => expect(shown.queryAllByRole('row')).toHaveLength(2));
    const rows = shown.getAllByRole('row');
    expect(rows.map((row) => Boolean(row.querySelector('.compositeblock-card-synced')))).toEqual([true, false]);
  });
});

describe('the copied Plone blocks on the canvas', () => {
  const teaser = (id: string) => ({ type: 'ploneBlock', '@type': 'teaser', id, href: [], children: [{ text: '' }] });
  const data: CompositeBlockData = {
    template: { id: 't', title: 'T', UID: 'u' },
    blocks: { main: { '@type': 'plate', value: [HEADING, teaser('t1'), teaser('t2')] } },
  };
  const labelsIn = (container: HTMLElement) =>
    [...container.querySelectorAll('.compositeblock-child-label')].map((label) => label.textContent);

  it('carry the name of their sidebar fieldset, so an empty one can be found', () => {
    const { container } = render(<CompositeBlockEdit block="b1" data={data} />);
    const fieldsets = CompositeBlockSchema({ formData: data }).fieldsets.slice(1).map((fieldset) => fieldset.title);
    expect(labelsIn(container)).toEqual(fieldsets);
  });

  it('carry no name in the view', () => {
    expect(labelsIn(render(<CompositeBlockView data={data} />).container)).toEqual([]);
  });
});

describe('the view', () => {
  it('draws the copy without fields and nothing for an empty block', () => {
    const { container } = render(<CompositeBlockView data={fromTemplate({}, TEMPLATE)} />);
    expect(container.querySelector('textarea')).toBeNull();
    expect(container.querySelector('h3')?.textContent).toBe('Our partners');
    expect(render(<CompositeBlockView data={{}} />).container.innerHTML).toBe('');
  });

  it('draws a copied Plone block with its own view', () => {
    const image = { type: 'ploneBlock', '@type': 'image', id: 'i1', url: '', children: [{ text: '' }] };
    const { container } = render(
      <CompositeBlockView data={{ template: { id: 't', title: 'T', UID: 'u' }, blocks: { main: { '@type': 'plate', value: [image] } } }} />,
    );
    expect(container.querySelector('.block.block-image')).toBeTruthy();
  });
});
