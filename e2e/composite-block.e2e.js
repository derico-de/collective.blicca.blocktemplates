/* E2E: a composite block from the slash menu to the published page.
 *
 *  1. "Block from template" in the slash menu opens the template dialog: the
 *     editor's own dialog, styled, with each template's image. Typing goes
 *     into its search, Escape empties it and then closes the dialog, and the
 *     block's one button opens it again.
 *  2. The template picked becomes the section's blocks, edited in place:
 *     typing into its heading and into its paragraph with a bold word, the
 *     sidebar showing the section for its text and the teaser for the teaser.
 *  3. Saved: a container block holding the edited blocks.
 *  4. The published page renders the section with the template's class.
 *  5. Reset to template asks in the bar, then brings back the template's words.
 *
 * Run through tests/test_e2e.py (`uv run --frozen --extra test invoke e2e`).
 * Variables the script reads:
 *   AURORA_E2E_SHOTS      directory for screenshots of each stage (optional)
 */
const path = require('node:path');
const {
  BASE,
  DESKTOP,
  api,
  caretAtTheEnd,
  check,
  login,
  openEditor,
  remove,
  run,
  saveButton,
} = require('@blicca/aurora-e2e/smoke-helpers');

const TEMPLATE_ID = 'composite-e2e';
const FOLDER_ID = 'compositeblock-e2e';
const PAGE_ID = 'page';
const SECTION = `[data-slate-editor] section.compositeblock.compositeblock-${TEMPLATE_ID}`;
const SIDEBAR = '#sidebar';

// 1x1 transparent PNG
const PNG_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP8//8/AwAI/AL+p5qgoAAAAABJRU5ErkJggg==';
const DIALOG = '[role="dialog"]';
const CARD = `${DIALOG} [role="row"]`;

const node = (type, text) => ({ type, children: [{ text }] });
const TEMPLATE_VALUE = [
  node('h3', 'Our partners'),
  { type: 'p', children: [{ text: 'A ' }, { text: 'few', bold: true }, { text: ' words.' }] },
  {
    type: 'ploneBlock',
    '@type': 'teaser',
    href: [],
    overwrite: true,
    title: 'Teaser title',
    children: [{ text: '' }],
  },
];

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
  process.env.AURORA_E2E_SHOTS
    ? page.screenshot({ path: path.join(process.env.AURORA_E2E_SHOTS, `${name}.png`) })
    : undefined;

const save = async (page) => {
  await saveButton(page).click();
  await page.waitForTimeout(3000);
};

const storedBlock = async () => {
  const { body } = await api('GET', `/${FOLDER_ID}/${PAGE_ID}`);
  return body.blocks.main.value.find((item) => item['@type'] === 'plone-collective.compositeblock');
};

/** Replace a field's words by mouse and keys, as a person does. */
const retype = async (page, field, words) => {
  await field.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type(words, { delay: 20 });
};

const sidebarShows = async (page, name) => (await page.locator(SIDEBAR).innerText()).includes(name);
const leaves = (node) => node.children.map((leaf) => [leaf.text, Boolean(leaf.bold)]);

run('composite-block', async (page) => {
  const { body: template } = await api('POST', '/block-templates', {
    '@type': 'CompositeBlockTemplate',
    id: TEMPLATE_ID,
    title: 'Composite e2e',
    description: 'Heading, text and a teaser',
    image: { data: PNG_B64, encoding: 'base64', filename: 'preview.png', 'content-type': 'image/png' },
    blocks: { main: { '@type': 'plate', value: TEMPLATE_VALUE } },
    blocks_layout: { items: [] },
  });
  await api('POST', '/', { '@type': 'Folder', id: FOLDER_ID, title: 'Composite block e2e' });
  await api('POST', `/${FOLDER_ID}`, {
    '@type': 'Document',
    id: PAGE_ID,
    title: 'Composite block e2e page',
    blocks: {
      main: {
        '@type': 'plate',
        value: [node('title', 'Composite block e2e page'), node('p', 'Start here.')],
      },
    },
    blocks_layout: { items: [] },
  });

  await login(page);
  await openEditor(page, `${FOLDER_ID}/${PAGE_ID}`);

  // -- 1. the dialog ----------------------------------------------------------
  await caretAtTheEnd(page, 'Start here.');
  await page.keyboard.press('Enter');
  await page.keyboard.type('/templ', { delay: 50 });
  await page.getByRole('option', { name: /Block from template/ }).first().waitFor({ timeout: 10000 });
  await page.keyboard.press('Enter');
  const pick = page.locator(CARD, { hasText: 'Composite e2e' });
  await pick.waitFor({ timeout: 15000 });
  expectEqual(
    await pick.locator('img').evaluate((image) => new URL(image.src).pathname.endsWith('/@@images/image/preview')),
    true,
    'dialog: the card shows the template image',
  );
  const modal = page.locator(DIALOG).locator('xpath=..');
  expectEqual(
    await modal.evaluate((element) => getComputedStyle(element).backgroundColor !== 'rgba(0, 0, 0, 0)'),
    true,
    'dialog: the editor styles it',
  );
  await page.keyboard.type('nothing like it', { delay: 20 });
  await page.locator(DIALOG).getByText(/No template matches/).waitFor({ timeout: 5000 });
  console.log('ok: dialog: typing goes into its search');
  await page.keyboard.press('Escape');
  await pick.waitFor({ timeout: 5000 });
  console.log('ok: dialog: Escape empties the search first');
  await shoot(page, '1-dialog');
  await page.keyboard.press('Escape');
  await page.locator(DIALOG).waitFor({ state: 'detached', timeout: 5000 });
  await page.getByRole('button', { name: 'Choose template' }).click();
  await pick.waitFor({ timeout: 15000 });
  console.log('ok: dialog: the block button opens it again');
  await pick.click();
  await page.locator(SECTION).waitFor({ timeout: 10000 });
  const heading = page.locator(`${SECTION} h3`).first();
  expectEqual(await heading.textContent(), 'Our partners', 'picked: the template blocks are the section blocks');

  // -- 2. editing in place -----------------------------------------------------
  await caretAtTheEnd(page, 'Our partners');
  for (const _ of 'partners') await page.keyboard.press('Backspace');
  await page.keyboard.type('friends', { delay: 20 });
  expectEqual(await heading.textContent(), 'Our friends', 'canvas: typing into the heading');
  expectEqual(await sidebarShows(page, 'Block from template'), true, 'sidebar: the section for its text');
  await caretAtTheEnd(page, ' words.');
  await page.keyboard.type(' More.', { delay: 20 });
  expectEqual(
    await page.locator(`${SECTION} [data-slate-node="element"]`, { hasText: 'A few' }).last().textContent(),
    'A few words. More.',
    'canvas: typing into the paragraph with a bold word',
  );
  await page.locator(`${SECTION} .block-teaser`).first().click();
  const title = page.locator(SIDEBAR).getByLabel('Title', { exact: true });
  await title.waitFor({ timeout: 15000 });
  expectEqual(await sidebarShows(page, 'Teaser'), true, 'sidebar: the teaser for the teaser');
  await retype(page, title, 'Edited in the sidebar');
  await page.waitForTimeout(500);
  expectEqual(await heading.textContent(), 'Our friends', 'sidebar: the typed heading stays');
  await shoot(page, '2-edited');

  // -- 3. saved ----------------------------------------------------------------
  await save(page);
  const block = await storedBlock();
  expectEqual(block.type, 'ploneContainer', 'saved: a container block');
  expectEqual(block.template.UID, template.UID, 'saved: the template reference');
  expectEqual(block.children[0].children, [{ text: 'Our friends' }], 'saved: the typed heading');
  expectEqual(
    leaves(block.children[1]),
    [['A ', false], ['few', true], [' words. More.', false]],
    'saved: the paragraph keeps its bold word',
  );
  expectEqual(block.children[2].title, 'Edited in the sidebar', 'saved: the sidebar field in the teaser');

  // -- 4. the published page ---------------------------------------------------
  await page.goto(`${BASE}/${FOLDER_ID}/${PAGE_ID}`, { waitUntil: 'domcontentloaded' });
  const published = page.locator(`section.compositeblock.compositeblock-${TEMPLATE_ID}`);
  expectEqual(await published.locator('h3').first().textContent(), 'Our friends', 'public: the section with its heading');
  expectEqual(await published.locator('p strong').first().textContent(), 'few', 'public: the bold word');
  await shoot(page, '3-public');

  // -- 5. reset ----------------------------------------------------------------
  await openEditor(page, `${FOLDER_ID}/${PAGE_ID}`);
  await caretAtTheEnd(page, 'Our friends');
  await page.locator(`${SECTION} .compositeblock-bar-ask`).click();
  await page.locator(`${SECTION} .compositeblock-bar-reset`).click();
  await page
    .waitForFunction((selector) => document.querySelector(selector)?.textContent === 'Our partners', `${SECTION} h3`, {
      timeout: 10000,
    })
    .catch(() => {});
  expectEqual(await heading.textContent(), 'Our partners', 'reset: the template words are back');
}, { cleanup, context: DESKTOP });
