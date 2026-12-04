const { chromium } = require('playwright');
const fs = require('fs');
// Records real app frames (run with the dev server on :3000).
const OUT = require('path').join(__dirname, 'assets') + '/';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1200);
  await p.getByText('Skip', { exact: true }).click().catch(()=>{});
  await p.addStyleTag({ content: 'nextjs-portal{display:none!important} *{caret-color:#2563eb}' });
  // dismiss the account banner so the layout is stable
  await p.locator('button[aria-label*="ismiss"]').first().click().catch(()=>{});
  await p.waitForTimeout(400);
  const boxes = {};
  const box = async (k, loc) => { boxes[k] = await loc.boundingBox(); };
  const name = p.getByLabel('Full name').first(), title = p.getByLabel('Job title').first();
  await box('name', name); await box('title', title);
  await box('preview', p.locator('#resume-preview'));
  await p.screenshot({ path: OUT + 'wide.png' });
  // type name
  await name.click(); await name.fill('');
  let i = 0;
  await p.screenshot({ path: OUT + `type_${String(i++).padStart(2,'0')}.png` });
  for (const ch of 'Priya Sharma') { await name.type(ch); await p.waitForTimeout(60); await p.screenshot({ path: OUT + `type_${String(i++).padStart(2,'0')}.png` }); }
  await title.click(); await title.fill('');
  for (const ch of 'Product Designer') { await title.type(ch); await p.waitForTimeout(60); await p.screenshot({ path: OUT + `type_${String(i++).padStart(2,'0')}.png` }); }
  boxes.typeFrames = i;
  // templates
  for (const t of ['Classic', 'Minimal', 'Compact', 'Modern']) {
    const card = p.getByRole('button', { name: new RegExp('^' + t) }).first();
    await box('tpl_' + t, card);
    await card.click(); await p.waitForTimeout(300);
    await p.screenshot({ path: OUT + `tpl_${t.toLowerCase()}.png` });
  }
  // download menu
  const dl = p.getByRole('button', { name: /Download/ }).first();
  await box('download', dl);
  await dl.click(); await p.waitForTimeout(400);
  await box('dl_pdf', p.getByRole('menuitem', { name: 'Download PDF' }));
  await box('dl_drive', p.getByRole('menuitem', { name: /Google Drive/ }));
  await p.screenshot({ path: OUT + 'dlmenu_full.png' });
  await p.keyboard.press('Escape');
  await box('save_account', p.getByRole('button', { name: /Save to account/ }));
  await box('signin', p.getByText('Sign in', { exact: true }).last());
  await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 'header_full.png' });
  fs.writeFileSync(OUT + 'boxes.json', JSON.stringify(boxes, null, 1));
  await b.close();
})();
