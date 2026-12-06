// Records real footage for How-to Part 4 (PDF, Markdown, Google Drive, autosave). See ../../_system/capture-lib.js
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const { start } = require('../../_system/capture-lib.js');
const OUT = path.join(__dirname, 'assets');
const TMP = path.join(__dirname, '.tmp');

// Show a downloaded file as a 1440x900 "screenshot" so the tutorial crop system can use it.
async function fileShot(C, name, html) {
  const p = await C.ctx.newPage();
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.setContent(`<body style="margin:0;background:#e2e8f0;font-family:Inter,system-ui,sans-serif;height:900px;display:flex;justify-content:center;align-items:flex-start;padding-top:40px;box-sizing:border-box">${html}</body>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, name + '.png') });
  await p.close();
}

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  // ---------- signed out: PDF, Markdown, autosave
  const C = await start(OUT);
  const p = C.page;
  await C.goto('/');
  await p.locator('button[aria-label*="ismiss"]').first().click().catch(() => {});
  await p.getByLabel('Full name').fill('Priya Sharma'); await p.waitForTimeout(400);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);

  const dl = p.getByRole('button', { name: 'Download', exact: true });
  await C.box('dl', dl);
  await C.shot('home');
  await dl.click(); await p.waitForTimeout(300);
  const item = (t) => p.getByRole('menuitem', { name: t });
  await C.box('pdfItem', item('Download PDF'));
  await C.box('mdItem', item('Download Markdown'));
  await C.box('driveItem', item('Save to Google Drive'));
  await C.box('menu', p.getByRole('menu'));
  await C.shot('menu');

  let [d] = await Promise.all([p.waitForEvent('download'), item('Download PDF').click()]);
  const pdfPath = path.join(TMP, d.suggestedFilename()); await d.saveAs(pdfPath);
  execSync(`pdftoppm -png -r 110 -f 1 -l 1 "${pdfPath}" "${TMP}/page"`);
  const pg = fs.readdirSync(TMP).find((f) => f.startsWith('page') && f.endsWith('.png'));
  const b64 = fs.readFileSync(path.join(TMP, pg)).toString('base64');
  await fileShot(C, 'pdf', `<div style="text-align:center"><div style="font:600 15px Inter,sans-serif;color:#334155;margin-bottom:12px">📄 ${d.suggestedFilename()}</div><img src="data:image/png;base64,${b64}" style="width:640px;box-shadow:0 10px 40px rgba(0,0,0,.2)"></div>`);
  C.boxes.pdfPage = [400, 40, 640, 860];

  await dl.click(); await p.waitForTimeout(300);
  await C.shot('menu2');
  [d] = await Promise.all([p.waitForEvent('download'), item('Download Markdown').click()]);
  const mdPath = path.join(TMP, d.suggestedFilename()); await d.saveAs(mdPath);
  const md = fs.readFileSync(mdPath, 'utf8').split('\n').slice(0, 30).join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  await fileShot(C, 'markdown', `<div><div style="font:600 15px Inter,sans-serif;color:#334155;margin-bottom:12px">📝 ${d.suggestedFilename()}</div><pre style="margin:0;width:760px;height:760px;overflow:hidden;background:#0f172a;color:#e2e8f0;border-radius:12px;padding:28px;font:15px/1.55 'JetBrains Mono',ui-monospace,monospace;white-space:pre-wrap;box-sizing:border-box">${md}</pre></div>`);
  C.boxes.mdPage = [340, 40, 760, 820];

  // autosave: edit something, reload, it's still there
  await C.box('saved', p.getByText('Saved automatically in your browser'));
  await C.shot('autosave');
  await C.typeFrames(p.getByLabel('Job title').first(), 'Product Designer', 'job');
  await p.waitForTimeout(800);
  await p.reload({ waitUntil: 'networkidle' }); await C.css(); await p.waitForTimeout(800);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
  await C.box('job2', p.getByLabel('Job title').first());
  await C.box('prevHead', p.locator('#resume-preview').getByText('Product Designer').first());
  await C.shot('reloaded');
  const keep = { ...C.boxes };
  await C.browser.close();

  // ---------- signed in: Save to Google Drive
  const D = await start(OUT, { signedIn: true, driveDemo: true });
  Object.assign(D.boxes, keep);
  const q = D.page;
  await D.goto('/');
  await q.locator('button[aria-label*="ismiss"]').first().click().catch(() => {});
  await q.getByLabel('Full name').fill('Priya Sharma'); await q.waitForTimeout(400);
  await q.evaluate(() => window.scrollTo(0, 0)); await q.waitForTimeout(300);
  const dl2 = q.getByRole('button', { name: 'Download', exact: true });
  await dl2.click(); await q.waitForTimeout(300);
  await D.box('driveItem2', q.getByRole('menuitem', { name: 'Save to Google Drive' }));
  await D.shot('drive_menu');
  await q.getByRole('menuitem', { name: 'Save to Google Drive' }).click(); await q.waitForTimeout(500);
  const dlg = q.locator('.animate-overlay-pop').filter({ hasText: 'Save to Google Drive' });
  await D.box('dialog', dlg);
  await D.box('saveBtn', dlg.getByRole('button', { name: 'Save', exact: true }));
  await D.shot('drive_prompt');
  await dlg.getByRole('button', { name: 'Save', exact: true }).click();
  await q.getByText('Saving to Drive…').waitFor({ timeout: 8000 });
  await D.shot('drive_saving');
  await q.getByRole('button', { name: /Done|Close|OK/ }).first().waitFor({ timeout: 15000 });
  await q.waitForTimeout(400);
  await D.box('overlay', q.locator('.animate-overlay-pop'));
  await D.shot('drive_done');
  await D.done();
  fs.rmSync(TMP, { recursive: true, force: true });
})();
