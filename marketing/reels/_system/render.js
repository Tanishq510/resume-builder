// Generic renderer: node render.js <reel_dir> <out.mp4>
// Renders <reel_dir>/reel.html frame by frame and muxes <reel_dir>/audio/mix.wav if present.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const TOK = require('./tokens.json');
const dir = path.resolve(process.argv[2]);
const out = path.resolve(process.argv[3] || path.join(dir, 'reel.mp4'));
const mix = path.join(dir, 'audio', 'mix.wav');
const FPS = TOK.canvas.fps, MX = TOK.mix, EX = TOK.export;
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: TOK.canvas.width, height: TOK.canvas.height } });
  await page.goto('file://' + path.join(dir, 'reel.html') + '?render', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const frames = Math.round((await page.evaluate(() => window.DURATION)) * FPS);
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    ...(fs.existsSync(mix) ? ['-i', mix, '-af', `loudnorm=I=${MX['target-lufs']}:TP=${MX['true-peak']}:LRA=11`, '-ac', '2'] : ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo']),
    '-map', '0:v', '-map', '1:a', '-shortest',
    '-c:v', EX.codec, '-preset', EX.preset, '-crf', String(EX.crf), '-pix_fmt', EX['pix-fmt'], '-profile:v', 'high',
    '-c:a', 'aac', '-b:a', MX['audio-bitrate'], '-movflags', '+faststart', out], { stdio: ['pipe', 'ignore', 'ignore'] });
  for (let i = 0; i < frames; i++) {
    await page.evaluate(t => window.render(t), i / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('Wrote', out, `(${frames} frames)`);
})();
