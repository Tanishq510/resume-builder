/*
  Shared helpers for recording real app footage (Format C tutorials).

  Prereqs:
    node marketing/reels/_system/mock/mock-supabase.js        # only for signed-in shots
    NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=dummy npx next dev -p 3000

  Screenshots are 1440x900 CSS px at 2x. Boxes (element rects, CSS px) are
  written to assets/boxes.js so the reel can aim cursors and crops.
*/
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { sessionCookie } = require('./mock/mock-supabase.js');

const APP = 'http://localhost:3000';
const HIDE = 'nextjs-portal{display:none!important} *{caret-color:#2563eb}';

async function start(outDir, { signedIn = false, driveDemo = false } = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, acceptDownloads: true });
  if (signedIn) await ctx.addCookies([sessionCookie()]);
  if (driveDemo) {
    await ctx.route('**/api/drive/status', (r) => r.fulfill({ json: { connected: true } }));
    await ctx.route('**/api/drive/upload', async (r) => {
      await new Promise((res) => setTimeout(res, 600));
      r.fulfill({ json: { success: true, webViewLink: 'https://drive.google.com/' } });
    });
  }
  const page = await ctx.newPage();
  const boxes = {};
  let n = 0;

  const C = {
    page, ctx, browser, boxes,
    async goto(url = '/', { skipOnboarding = true } = {}) {
      await page.goto(APP + url, { waitUntil: 'networkidle' });
      await page.addStyleTag({ content: HIDE });
      await page.waitForTimeout(700);
      if (skipOnboarding) await page.getByText('Skip', { exact: true }).click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(250);
    },
    async css() { await page.addStyleTag({ content: HIDE }); },
    async shot(name) {
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(outDir, name + '.png') });
      n++;
      return name + '.png';
    },
    async box(key, locator) {
      const b = await locator.boundingBox();
      if (b) boxes[key] = [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)];
      return boxes[key];
    },
    /** Type text one key at a time, screenshot every keystroke -> prefix_00.png ... */
    async typeFrames(locator, text, prefix, { clear = true } = {}) {
      await locator.click();
      if (clear) await locator.fill('');
      await C.box(prefix, locator);
      let i = 0;
      const frames = [];
      const snap = async () => {
        const f = `${prefix}_${String(i++).padStart(2, '0')}`;
        await page.screenshot({ path: path.join(outDir, f + '.png') });
        frames.push(f + '.png');
      };
      await snap();
      for (const ch of text) {
        if (ch === '\n') await page.keyboard.press('Enter'); else await page.keyboard.type(ch);
        await page.waitForTimeout(40);
        await snap();
      }
      await C.box(prefix, locator);  // position after typing (typing can scroll the page)
      boxes[prefix + '__frames'] = frames.length;
      return frames;
    },
    /** Scroll so an element sits near the top of the viewport. */
    async scrollTo(locator, offset = 140) {
      await locator.evaluate((el, off) => window.scrollBy(0, el.getBoundingClientRect().top - off), offset);
      await page.waitForTimeout(300);
    },
    async done() {
      fs.writeFileSync(path.join(outDir, 'boxes.js'), 'window.BOXES = ' + JSON.stringify(boxes, null, 1) + ';\n');
      await browser.close();
      console.log(`captured ${n} shots + frames -> ${outDir}`);
    },
  };
  return C;
}

module.exports = { start, APP };
