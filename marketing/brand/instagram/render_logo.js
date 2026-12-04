// Renders the Instagram profile-picture variants (1080x1080 PNG).
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  await p.goto('file://' + path.join(__dirname, 'logo.html'));
  for (const v of ['tile', 'badge', 'light']) {
    await p.evaluate(v => document.body.dataset.v = v, v);
    await p.screenshot({ path: path.join(__dirname, `profile-${v}.png`) });
  }
  await b.close();
})();

// Wordmarks (transparent PNG): white text for dark backgrounds, navy for light ones.
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1800, height: 400 } });
  await p.goto('file://' + path.join(__dirname, 'wordmark.html'));
  for (const v of ['dark', 'light']) {
    await p.evaluate(v => document.body.className = v, v);
    await p.screenshot({ path: path.join(__dirname, `wordmark-on-${v}.png`), omitBackground: true });
  }
  await b.close();
})();
