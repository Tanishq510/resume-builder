// Records real footage for How-to Part 5 (sign in, save to account, dashboard, any computer).
// Signed-in screens use the DEMO mock (../../_system/mock/mock-supabase.js) - no real account.
const path = require('path');
const { start } = require('../../_system/capture-lib.js');
const OUT = path.join(__dirname, 'assets');

(async () => {
  // ---------- signed out: the Sign in button and login page
  const A = await start(OUT);
  let p = A.page;
  await A.goto('/');
  await p.getByLabel('Full name').fill('Priya Sharma'); await p.waitForTimeout(300);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
  const signIn = p.locator('header').getByRole('link', { name: 'Sign in', exact: true }).or(p.locator('header').getByRole('button', { name: 'Sign in', exact: true })).first();
  await A.box('signIn', signIn);
  await A.box('saveAcct', p.getByRole('button', { name: /Save to account/ }));
  await A.shot('signed_out');
  await signIn.click(); await p.waitForURL('**/login**'); await A.css(); await p.waitForTimeout(500);
  await A.box('google', p.getByRole('button', { name: /Continue with Google/ }));
  await A.box('loginCard', p.getByText('Sign in to save your resumes'));
  await A.shot('login');
  const keep = { ...A.boxes };
  await A.browser.close();

  // ---------- signed in (demo): save the current draft to the account
  const B = await start(OUT, { signedIn: true });
  Object.assign(B.boxes, keep);
  p = B.page;
  await B.goto('/');
  await p.getByLabel('Full name').fill('Priya Sharma'); await p.waitForTimeout(300);
  await p.getByLabel('Job title').first().fill('Product Designer'); await p.waitForTimeout(300);
  await p.locator('button[aria-label*="ismiss"]').first().click().catch(() => {});
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
  const save = p.getByRole('button', { name: /Save to account/ });
  await B.box('saveAcct2', save);
  await B.box('user', p.getByRole('button', { name: /Priya Sharma/ }).first());
  await B.shot('signed_in');
  await save.click();
  await p.waitForURL('**resumeId=**', { timeout: 15000 }); await B.css(); await p.waitForTimeout(1500);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
  const status = p.locator('header p').first();
  await B.box('status', status);
  await B.shot('saved_cloud');
  // edit -> "Saving…" -> "Saved"
  await p.getByLabel('Job title').first().click();
  await p.keyboard.press('End'); await p.keyboard.type(' · Remote');
  await p.getByText('Saving…').first().waitFor({ timeout: 5000 });
  await B.shot('saving');
  await p.getByText('· Saved').first().waitFor({ timeout: 8000 }); await p.waitForTimeout(300);
  await B.shot('synced');

  // ---------- dashboard
  await B.goto('/dashboard', { skipOnboarding: false });
  await p.waitForTimeout(800);
  await p.getByRole('button', { name: "Don't save" }).click({ timeout: 3000 }).catch(() => {});
  await p.waitForTimeout(500);
  await B.box('newBtn', p.getByRole('button', { name: 'New resume' }));
  await B.box('cards', p.locator('main ul'));
  const card1 = p.locator('main ul li').first();
  await B.box('card1', card1);
  await B.shot('dashboard');
  await card1.click(); await p.waitForTimeout(1200);
  await B.box('editBtn', p.getByRole('button', { name: 'Edit this resume' }));
  await B.box('copyBtn', p.getByRole('button', { name: 'Save as new copy' }));
  await B.shot('preview_modal');
  await p.getByRole('button', { name: 'Close', exact: true }).click(); await p.waitForTimeout(400);
  const act = p.getByLabel('Resume actions').nth(1);
  await B.box('actions', act);
  await act.click(); await p.waitForTimeout(300);
  await B.box('renameItem', p.getByRole('menuitem', { name: 'Rename' }));
  await B.box('deleteItem', p.getByRole('menuitem', { name: 'Delete' }));
  await B.shot('actions_menu');
  const keep2 = { ...B.boxes };
  await B.browser.close();

  // ---------- "another computer": fresh browser, same account, nothing stored locally
  const D = await start(OUT, { signedIn: true });
  Object.assign(D.boxes, keep2);
  p = D.page;
  await p.setViewportSize({ width: 1440, height: 900 });
  await D.goto('/dashboard', { skipOnboarding: false });
  await p.waitForTimeout(800);
  await p.getByRole('button', { name: "Don't save" }).click({ timeout: 2000 }).catch(() => {});
  await p.waitForTimeout(500);
  await D.box('card1b', p.locator('main ul li').first());
  await D.shot('other_dashboard');
  await p.locator('main ul li').first().click(); await p.waitForTimeout(1200);
  await p.getByRole('button', { name: 'Edit this resume' }).click();
  await p.waitForURL('**resumeId=**', { timeout: 15000 }); await D.css(); await p.waitForTimeout(1500);
  await p.getByText('Skip', { exact: true }).click({ timeout: 1500 }).catch(() => {});
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
  await D.box('status2', p.locator('header p').first());
  await D.box('job3', p.getByLabel('Job title').first());
  await D.shot('other_editor');
  await D.done();
})();
