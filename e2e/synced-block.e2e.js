/* E2E: a block from a synced template, shown live on every page.
 *
 *  1. The dialog marks the synced template; once picked, the canvas shows its
 *     blocks without fields, and the bar links to the template.
 *  2. Saved, the page stores the reference only.
 *  3. A change to the template reaches the editor and the published page,
 *     where anonymous visitors see it though the template is private.
 *  4. A save that sends words of its own stores none of them.
 *
 * Run through tests/test_e2e.py (`uv run --frozen --extra test invoke e2e`).
 */
const path = require('node:path');
const { BASE, DESKTOP, api, caretAtTheEnd, check, login, newContext, openEditor, remove, run, saveButton } = require(
  '@blicca/aurora-e2e/smoke-helpers',
);

const TEMPLATE_ID = 'synced-e2e';
const FOLDER_ID = 'syncedblock-e2e';
const PAGE_ID = 'page';
const SECTION = `[data-slate-editor] section.compositeblock.compositeblock-${TEMPLATE_ID}`;
const DIALOG = '[role="dialog"]';

const node = (type, text) => ({ type, children: [{ text }] });
const region = (...nodes) => ({ main: { '@type': 'plate', value: nodes } });

const cleanup = async () => {
  await remove(FOLDER_ID);
  await remove(`block-templates/${TEMPLATE_ID}`);
};

function expectEqual(actual, expected, what) {
  if (check(JSON.stringify(actual) === JSON.stringify(expected), `${what}: ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`)) {
    console.log(`ok: ${what}`);
  }
}

const shoot = (page, name) =>
  process.env.AURORA_E2E_SHOTS ? page.screenshot({ path: path.join(process.env.AURORA_E2E_SHOTS, `${name}.png`) }) : undefined;

const storedPage = async () => (await api('GET', `/${FOLDER_ID}/${PAGE_ID}`)).body;
const storedBlock = (body) => body.blocks.main.value.find((item) => item['@type'] === 'plone-collective.compositeblock');

run('synced-block', async (page, { browser, seen }) => {
  await api('POST', '/block-templates', {
    '@type': 'CompositeBlockTemplate',
    id: TEMPLATE_ID,
    title: 'Synced e2e',
    synced: true,
    blocks: region(node('h3', 'Shared words')),
    blocks_layout: { items: [] },
  });
  await api('POST', '/', { '@type': 'Folder', id: FOLDER_ID, title: 'Synced block e2e' });
  await api('POST', `/${FOLDER_ID}`, {
    '@type': 'Document',
    id: PAGE_ID,
    title: 'Synced block e2e page',
    blocks: region(node('title', 'Synced block e2e page'), node('p', 'Start here.')),
    blocks_layout: { items: [] },
  });

  await login(page);
  await openEditor(page, `${FOLDER_ID}/${PAGE_ID}`);

  // -- 1. inserting --------------------------------------------------------------
  await caretAtTheEnd(page, 'Start here.');
  await page.keyboard.press('Enter');
  await page.keyboard.type('/templ', { delay: 50 });
  await page.getByRole('option', { name: /Block from template/ }).first().waitFor({ timeout: 10000 });
  await page.keyboard.press('Enter');
  const card = page.locator(`${DIALOG} [role="row"]`, { hasText: 'Synced e2e' });
  await card.waitFor({ timeout: 15000 });
  expectEqual(await card.locator('.compositeblock-card-synced').count(), 1, 'dialog: the template is marked as synced');
  await card.click();
  await page.locator(SECTION).waitFor({ timeout: 10000 });
  expectEqual(await page.locator(`${SECTION} h3`).textContent(), 'Shared words', 'canvas: the template words');
  // Its blocks are inert: the press lands on the section, as a person's does.
  const box = await page.locator(`${SECTION} h3`).boundingBox();
  await page.mouse.click(box.x + 10, box.y + box.height / 2);
  expectEqual(
    await page.locator(`${SECTION} .compositeblock-bar-edit`).getAttribute('href', { timeout: 5000 }),
    `${BASE}/block-templates/${TEMPLATE_ID}/@@aurora-edit`,
    'canvas: a press on its blocks selects it, and its bar links to the template',
  );
  await page.keyboard.press('Escape');
  await caretAtTheEnd(page, 'Start here.');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.type('typed', { delay: 20 });
  expectEqual(await page.locator(`${SECTION} h3`).textContent(), 'Shared words', 'canvas: its blocks take no typing');
  await shoot(page, '1-synced');

  // -- 2. saved ------------------------------------------------------------------
  await saveButton(page).click();
  await page.waitForTimeout(3000);
  const block = storedBlock(await storedPage());
  expectEqual([block.type, block.template.synced, block.locked], ['ploneContainer', true, true], 'saved: a locked container block');

  // -- 3. the template changes -----------------------------------------------------
  await api('PATCH', `/block-templates/${TEMPLATE_ID}`, { blocks: region(node('h3', 'New shared words')) });
  await openEditor(page, `${FOLDER_ID}/${PAGE_ID}`);
  await page.locator(SECTION).waitFor({ timeout: 15000 });
  expectEqual(await page.locator(`${SECTION} h3`).textContent(), 'New shared words', 'editor: the template as it is now');
  await api('POST', `/${FOLDER_ID}/@workflow/publish`);
  await api('POST', `/${FOLDER_ID}/${PAGE_ID}/@workflow/publish`);
  const visitor = await newContext(browser, seen, DESKTOP);
  const view = await visitor.newPage();
  await view.goto(`${BASE}/${FOLDER_ID}/${PAGE_ID}`, { waitUntil: 'domcontentloaded' });
  expectEqual(
    await view.locator(`section.compositeblock-${TEMPLATE_ID} h3`).textContent(),
    'New shared words',
    'public: a visitor sees the private template words',
  );
  await shoot(view, '2-public');

  // -- 4. a forged copy ------------------------------------------------------------
  // The editor still holds the page's lock; a client of its own takes it over first.
  await api('DELETE', `/${FOLDER_ID}/${PAGE_ID}/@lock`, { force: true });
  const body = await storedPage();
  const forged = body.blocks.main.value.map((item) =>
    item['@type'] === 'plone-collective.compositeblock' ? { ...item, blocks: region(node('h3', 'Forged words')) } : item,
  );
  await api('PATCH', `/${FOLDER_ID}/${PAGE_ID}`, { blocks: { main: { '@type': 'plate', value: forged } } });
  await view.reload({ waitUntil: 'domcontentloaded' });
  expectEqual(
    await view.locator(`section.compositeblock-${TEMPLATE_ID} h3`).textContent(),
    'New shared words',
    'forged: the page keeps showing the template',
  );
}, { cleanup, context: DESKTOP });
