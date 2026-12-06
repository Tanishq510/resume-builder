// Records real footage for How-to Part 1 (getting started). See ../../_system/capture-lib.js
const path = require('path');
const { start } = require('../../_system/capture-lib.js');
const DEMO_PDF = path.join(__dirname, '../../_system/mock/demo-upload/Arjun_Mehta_Resume.pdf');

(async () => {
  const C = await start(path.join(__dirname, 'assets'));
  const p = C.page;

  // 1. Welcome (no sign-up)
  await C.goto('/', { skipOnboarding: false });
  await C.box('takeTour', p.getByText('Take the tour', { exact: true }));
  await C.box('welcome', p.locator('[role=dialog]').first());
  await C.shot('welcome');

  // 2. Tour
  await p.getByText('Take the tour', { exact: true }).click();
  await p.waitForTimeout(600);
  await C.shot('tour1');
  await C.box('tourNext', p.getByRole('button', { name: 'Next', exact: true }));
  await p.getByRole('button', { name: 'Next', exact: true }).click(); await p.waitForTimeout(600);
  await C.shot('tour2');

  // 3. Upload an existing resume
  await C.goto('/');
  await p.locator('button[aria-label*="ismiss"]').first().click().catch(() => {});
  await C.shot('editor');
  const more = p.locator('button[title="More"]');
  await C.box('more', more);
  await more.click(); await p.waitForTimeout(300);
  await C.box('mUpload', p.locator('button', { hasText: 'Upload resume' }));
  await C.box('mSample', p.locator('button', { hasText: /sample/i }));
  await C.box('mClear', p.locator('button', { hasText: /^\s*Clear all/ }).first());
  await C.shot('more_open');
  await p.locator('input[type=file]').first().setInputFiles(DEMO_PDF);
  await p.getByRole('button', { name: 'Import', exact: true }).waitFor({ timeout: 15000 });
  await C.box('importBtn', p.getByRole('button', { name: 'Import', exact: true }));
  await C.shot('import_confirm');
  await p.getByRole('button', { name: 'Import', exact: true }).click();
  await p.waitForTimeout(1500);
  await C.shot('imported');

  // 4. Sample data / clear all
  await more.click(); await p.waitForTimeout(300);
  await p.locator('button', { hasText: /sample/i }).click(); await p.waitForTimeout(400);
  await C.shot('sample_confirm');
  await p.getByRole('button', { name: 'Confirm', exact: true }).click(); await p.waitForTimeout(900);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
  await C.shot('sample');
  await more.click(); await p.waitForTimeout(300);
  await C.shot('more_open2');
  await p.locator('button', { hasText: /^\s*Clear all/ }).first().click(); await p.waitForTimeout(400);
  await C.box('clearConfirm', p.getByRole('button', { name: 'Clear all' }).last());
  await C.shot('clear_confirm');
  await p.getByRole('button', { name: 'Clear all' }).last().click(); await p.waitForTimeout(900);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
  await C.shot('cleared');
  await C.done();
})();
