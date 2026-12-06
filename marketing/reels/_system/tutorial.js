/*
  Format C builder: turns window.EPISODE (episode.js) + window.TUT_TIMINGS
  (timings.js, from tutorial_build.py) + window.BOXES (assets/boxes.js)
  into .scene.cut elements. Load BEFORE reel.js.

  Shot fields:
    img  : "file.png"            or  flip: "prefix" (frames prefix_00.png… counted in BOXES)
    crop : [x, y, w, h]          CSS px of the 1440x900 screenshot, or
    focus: "boxKey" | [keys] | [x,y,w,h]  auto-zoom onto element(s) (+ minW, aspect, pad)
    click: "boxKey" | [x, y]     cursor glides in and clicks at TUT.click-at
    row  : "boxKey" | [x,y,w,h]  highlight that lights up on the click
    w    : relative duration weight inside the step (default 1)
*/
(function () {
  const E = window.EPISODE, T = window.TUT_TIMINGS, B = window.BOXES || {};
  const css = getComputedStyle(document.documentElement);
  const PANEL_W = 1000, PANEL_TOP = 640, PANEL_MAX_H = 920, CLICK_AT = 0.55;
  const stage = document.getElementById('stage');
  const nSteps = E.steps.length;

  const center = (k) => Array.isArray(k) ? k : [B[k][0] + B[k][2] / 2, B[k][1] + B[k][3] / 2];
  const rect = (k) => Array.isArray(k) ? k : B[k];
  // Auto-zoom: frame the union of one or more boxes, at least minW wide (CSS px of the screenshot).
  function focusCrop(s) {
    const keys = Array.isArray(s.focus) && typeof s.focus[0] !== 'number' ? s.focus : [s.focus];
    const rs = keys.map(rect);
    const x0 = Math.min(...rs.map(r => r[0])), y0 = Math.min(...rs.map(r => r[1]));
    const x1 = Math.max(...rs.map(r => r[0] + r[2])), y1 = Math.max(...rs.map(r => r[1] + r[3]));
    const pad = s.pad ?? 40, aspect = s.aspect ?? 0.6;
    const W = Math.min(1440, Math.max(x1 - x0 + 2 * pad, s.minW ?? 480));
    const H = Math.min(900, Math.max(W * aspect, y1 - y0 + 2 * pad));
    const cx = Math.max(0, Math.min(1440 - W, (x0 + x1) / 2 - W / 2));
    const cy = Math.max(0, Math.min(900 - H, (y0 + y1) / 2 - H / 2));
    return [cx, cy, W, H];
  }
  const dots = (cur) => `<div class="tut-dots">${E.steps.map((_, i) => `<i class="${i < cur ? 'done' : i === cur ? 'on' : ''}"></i>`).join('')}</div>`;
  const series = `How to · Part ${E.part}/${E.of}`;
  const badge = (size = 240) => `<div class="badge-logo" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><use href="#i-doc"/></svg>
      <div class="chk" style="width:${size * .43}px;height:${size * .43}px"><svg width="${size * .25}" height="${size * .25}"><use href="#i-check"/></svg></div></div>`;

  // ---- Intro card
  stage.insertAdjacentHTML('beforeend', `
  <section class="scene cut" data-in="${T.intro[0]}" data-out="${T.intro[1]}" style="--s:${T.intro[0]}s">
    <div class="a" style="animation: pop .6s calc(var(--s) + .05s) both">${badge()}</div>
    <div class="tut-series a" style="margin-top: 60px; animation: fadeIn .4s calc(var(--s) + .3s) both">${series}</div>
    <div class="display a" style="margin-top: 26px; animation: fadeUp .6s calc(var(--s) + .4s) both">${E.title}</div>
    <div class="a" style="margin-top: 40px; animation: fadeIn .4s calc(var(--s) + .8s) both">${dots(-1)}</div>
  </section>`);

  // ---- Steps → shots
  E.steps.forEach((step, si) => {
    const st = T.steps[si];
    step.shots.forEach((s, hi) => {
      const [a, b] = st.shots[hi];
      const [cx, cy, cw, ch] = s.crop || focusCrop(s);
      const k = PANEL_W / cw, H = Math.min(PANEL_MAX_H, Math.round(ch * k));
      const imgStyle = `width:${1440 * k}px; left:${-cx * k}px; top:${-cy * k}px;`;
      const assets = 'assets/';
      let media;
      if (s.flip) {
        const n = B[s.flip + '__frames'];
        const frames = Array.from({ length: n }, (_, i) => `${assets}${s.flip}_${String(i).padStart(2, '0')}.png`);
        media = `<div class="flip" data-t0="${a}" data-t1="${b - 0.2}">${frames.map(f => `<img src="${f}" style="${imgStyle}">`).join('')}</div>`;
      } else {
        media = `<img src="${assets}${s.img}" style="${imgStyle}">`;
      }
      const at = (x, y) => `left:${(x - cx) * k}px; top:${(y - cy) * k}px;`;
      let extra = '';
      if (s.row) {
        const [rx, ry, rw, rh] = rect(s.row);
        extra += `<div class="highlight a" style="${at(rx - 4, ry - 4)} width:${(rw + 8) * k}px; height:${(rh + 8) * k}px; border: 4px solid var(--color-accent); animation: fadeIn .15s calc(var(--s) + ${CLICK_AT}s) both"></div>`;
      }
      if (s.click) {
        const [x, y] = center(s.click);
        const sz = Math.max(70, Math.min(120, 26 * k));
        extra += `<svg class="a" width="${sz}" height="${sz}" style="position:absolute; ${at(x - 3, y - 3)} animation: cursorMove .45s calc(var(--s) + .05s) both, click .2s calc(var(--s) + ${CLICK_AT}s) both"><use href="#i-cursor"/></svg>`;
      }
      const first = hi === 0;
      const head = `
        <div class="tut-head">
          <div class="tut-series">${series}</div>
          ${dots(si)}
          <div class="tut-kicker ${first ? 'a' : ''}" style="${first ? 'animation: fadeIn .3s var(--s) both' : ''}">Step ${si + 1}</div>
          <div class="tut-title ${first ? 'a' : ''}" style="${first ? 'animation: fadeUp .5s calc(var(--s) + .05s) both' : ''}">${step.title}</div>
        </div>`;
      stage.insertAdjacentHTML('beforeend', `
      <section class="scene cut" data-in="${a}" data-out="${b}" style="--s:${a}s">
        ${head}
        <div class="panel a" style="height:${H}px; top:${PANEL_TOP}px; animation: ${first ? 'riseIn .6s' : 'bump var(--motion-cut-bump-dur)'} var(--s) both">
          <div class="cam a" style="animation: push ${b - a}s linear var(--s) both">${media}${extra}</div>
        </div>
      </section>`);
    });
  });

  // ---- Outro card
  const last = E.part === E.of;
  stage.insertAdjacentHTML('beforeend', `
  <section class="scene cut" data-in="${T.outro[0]}" data-out="${T.outro[1] + 1}" style="--s:${T.outro[0]}s">
    <div class="a" style="animation: pop .6s calc(var(--s) + .05s) both">${badge(200)}</div>
    <div class="kicker a" style="margin-top: 60px; animation: fadeIn .4s calc(var(--s) + .25s) both">${last ? 'That\'s everything' : 'Up next'}</div>
    <div class="title a" style="animation: fadeUp .6s calc(var(--s) + .35s) both">${E.next}</div>
    <div class="a" style="margin-top: 70px; animation: pop .5s calc(var(--s) + .8s) both">
      <div class="cta a loop" style="animation: pulse 1s calc(var(--s) + 1.3s) 2 both">createfreeresume.com</div>
    </div>
    <div class="a muted" style="margin-top: 34px; font-size: 40px; font-weight: 600; animation: fadeIn .4s calc(var(--s) + 1s) both">🔗 link in bio${last ? '' : ' · follow for part ' + (E.part + 1)}</div>
  </section>`);

  window.REEL_DURATION = T.duration;
})();
