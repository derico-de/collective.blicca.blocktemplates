/* E2E: adding a template from the control panel leads back to it. Run through tests/test_e2e.py. */
const { BASE, DESKTOP, check, login, remove, run, saveButton } = require('@blicca/aurora-e2e/smoke-helpers');

const PANEL = `${BASE}/@@block-templates-controlpanel`;
const SAVED_ID = 'panel-saved-e2e';
const CANCELLED_ID = 'panel-cancelled-e2e';

const cleanup = async () => {
  await remove(`block-templates/${SAVED_ID}`);
  await remove(`block-templates/${CANCELLED_ID}`);
};

const openAddForm = async (page) => {
  await page.goto(PANEL, { waitUntil: 'domcontentloaded' });
  await page.locator('#content-core a.btn-primary').click();
  await page.locator('#form-buttons-cancel').waitFor();
};

const addTemplate = async (page, title) => {
  await openAddForm(page);
  await page.locator('input[name$=".title"]').fill(title);
  await page.locator('#form-buttons-save').click();
  await page.locator('[data-slate-editor]').waitFor({ timeout: 30000 });
};

async function expectPanelAfter(page, leave, what) {
  await leave();
  await page.waitForURL(PANEL, { timeout: 15000 }).catch(() => {});
  if (check(page.url() === PANEL, `${what}: at ${page.url()}, expected ${PANEL}`)) {
    console.log(`ok: ${what}`);
  }
}

run('controlpanel', async (page) => {
  await login(page);

  await openAddForm(page);
  await expectPanelAfter(page, () => page.locator('#form-buttons-cancel').click(), 'add form: Cancel leads back');

  await addTemplate(page, 'Panel saved e2e');
  await page.locator('[data-slate-editor]').click();
  await page.keyboard.press('Control+End');
  await page.keyboard.type(' typed', { delay: 20 });
  await expectPanelAfter(page, () => saveButton(page).click(), 'editor: Save leads back');
  if (check((await page.locator(`#content-core a[href$="/block-templates/${SAVED_ID}"]`).count()) === 1, 'the table lists the template')) {
    console.log('ok: the table lists the template');
  }

  await addTemplate(page, 'Panel cancelled e2e');
  await expectPanelAfter(page, () => page.locator('.aurora-cancel').click(), 'editor: Cancel leads back');
}, { cleanup, context: DESKTOP });
