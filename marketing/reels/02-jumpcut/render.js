// Renders reel.html to an MP4 (1080x1920, 30fps) via Playwright + ffmpeg.
// Usage: node render.js [out.mp4]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const mix = path.join(__dirname, 'audio', 'mix.wav');
const TOK = require('../_system/tokens.json');
const FPS = TOK.canvas.fps;
const MX = TOK.mix, EX = TOK.export;
const out = process.argv[2] || path.join(__dirname, 'createfreeresume-jumpcut-reel.mp4');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: TOK.canvas.width, height: TOK.canvas.height }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'reel.html') + '?render', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const duration = await page.evaluate(() => window.DURATION);
  const frames = Math.round(duration * FPS);
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    ...(fs.existsSync(mix) ? ['-i', mix, '-af', `loudnorm=I=${MX['target-lufs']}:TP=${MX['true-peak']}:LRA=11`, '-ac', '2'] : ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo']),
    '-map', '0:v', '-map', '1:a', '-shortest',
    '-c:v', EX.codec, '-preset', EX.preset, '-crf', String(EX.crf), '-pix_fmt', EX['pix-fmt'], '-profile:v', 'high',
    '-c:a', 'aac', '-b:a', MX['audio-bitrate'], '-movflags', '+faststart', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  for (let i = 0; i < frames; i++) {
    await page.evaluate(t => window.render(t), i / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`frame ${i}/${frames}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('Wrote', out);
})();
