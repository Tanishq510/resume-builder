// Records real footage for How-to Part 3 (templates, live preview, headings, reorder). See ../../_system/capture-lib.js
const path = require('path');
const { start } = require('../../_system/capture-lib.js');

(async () => {
  const C = await start(path.join(__dirname, 'assets'));
  const p = C.page;
  const card = (t) => p.getByRole('button', { name: new RegExp('^' + t) }).first();
  const prev = p.locator('#resume-preview');

  await C.goto('/');
  await p.locator('button[aria-label*="ismiss"]').first().click().catch(() => {});
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);

  // 1. Templates
  for (const t of ['Modern', 'Classic', 'Minimal', 'Compact']) await C.box('t' + t, card(t));
  await C.shot('tpl_modern');
  for (const t of ['Classic', 'Minimal', 'Compact']) {
    await card(t).click(); await p.waitForTimeout(400);
    await C.shot('tpl_' + t.toLowerCase());
  }
  await card('Modern').click(); await p.waitForTimeout(400);

  // 2. Live preview: type a new job title, watch the preview
  await C.box('prevHead', prev.getByText('Jordan Lee', { exact: true }).first());
  await C.typeFrames(p.getByPlaceholder('Software Engineer', { exact: true }), 'Staff Software Engineer', 'live');
  await C.box('prevTitle', prev.getByText('Staff Software Engineer', { exact: true }).first());

  // 3. Rename a heading
  const hExp = p.getByRole('button', { name: 'Experience', exact: true }).first();
  await C.scrollTo(hExp, 200);
  await C.box('hExp', hExp);
  await C.shot('head_before');
  await hExp.click(); await p.waitForTimeout(250);
  const inp = p.locator('input:focus');
  await C.typeFrames(inp, 'Work History', 'rename');
  await inp.press('Enter'); await p.waitForTimeout(300);
  await C.box('prevWork', prev.getByText('Work History', { exact: true }).first());
  await C.shot('head_after');

  // 4. Collapse to tidy up, then drag to reorder
  const expHead = p.getByRole('button', { name: 'Work History', exact: true }).first();
  const eduHead = p.getByRole('button', { name: 'Education', exact: true }).first();
  const skillsHead = p.getByRole('button', { name: 'Skills', exact: true }).first();
  await C.scrollTo(expHead, 200);
  await C.box('collapse', p.getByLabel('Collapse section').first());
  await C.box('hWork', expHead);
  await C.shot('collapse_before');
  await p.getByLabel('Collapse section').first().click(); await p.waitForTimeout(300);
  await p.getByLabel('Collapse section').first().click(); await p.waitForTimeout(400);  // Education too
  await C.scrollTo(expHead, 200);
  await C.box('hWork', expHead);
  await C.box('hEdu', eduHead);
  await C.box('hSkills', skillsHead);
  await C.shot('collapsed');
  // the drag handle sits on the same row as its section heading
  const handleOf = async (h) => {
    const hy = (await h.boundingBox()).y;
    const all = p.getByLabel('Drag to reorder section');
    let best = 0, bd = 1e9;
    for (let i = 0; i < await all.count(); i++) {
      const b = await all.nth(i).boundingBox();
      if (b && Math.abs(b.y - hy) < bd) { bd = Math.abs(b.y - hy); best = i; }
    }
    return all.nth(best);
  };
  const skillsHandle = await handleOf(skillsHead);
  await C.box('drag', skillsHandle);
  const hb = await skillsHandle.boundingBox(), eb = await eduHead.boundingBox();
  await p.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
  await p.mouse.down();
  await p.mouse.move(hb.x + 30, hb.y - 20, { steps: 5 });
  await p.mouse.move(eb.x + 60, eb.y + 10, { steps: 10 });
  await p.waitForTimeout(250);
  await C.shot('drag_mid');
  await p.mouse.up(); await p.waitForTimeout(600);
  await C.scrollTo(expHead, 200);
  await C.box('hSkills2', skillsHead);
  await C.box('hEdu2', eduHead);
  await C.shot('reorder_after');
  await C.done();
})();
