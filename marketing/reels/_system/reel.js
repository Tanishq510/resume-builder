/*
  Shared engine for createfreeresume.com reels.
  - Injects the icon sprite (use with <svg><use href="#i-check"/></svg>)
  - Applies timings.js (window.TIMINGS) so scenes follow the voiceover
  - Exposes window.render(t) + window.DURATION for render.js
  - Plays in real time when opened without ?render (for previewing)
  Include at the END of <body>, after optional <script src="timings.js">.
*/
(function () {
  const ICONS = `
  <svg width="0" height="0" style="position:absolute"><defs>
    <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></symbol>
    <symbol id="i-doc" viewBox="0 0 24 24"><path d="M7 2.8h8.5L19.5 7v12.4a1.8 1.8 0 0 1-1.8 1.8H7a1.8 1.8 0 0 1-1.8-1.8V4.6A1.8 1.8 0 0 1 7 2.8z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9 9h6.5M9 12.5h6.5M9 16h3.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></symbol>
    <symbol id="i-lock" viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.4" fill="currentColor"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/></symbol>
    <symbol id="i-cloud" viewBox="0 0 24 24"><path d="M7 18.5h10.5a4.2 4.2 0 0 0 .6-8.36A6 6 0 0 0 6.4 9.2 4.7 4.7 0 0 0 7 18.5z" fill="currentColor"/></symbol>
    <symbol id="i-cursor" viewBox="0 0 24 24"><path d="M4 2.5l15 9-6.6 1.6 3.9 7-2.8 1.5-3.9-7L4.6 19z" fill="#0f172a" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></symbol>
    <symbol id="i-monitor" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="13.5" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 21h6M12 16.5V21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  </defs></svg>`;
  document.body.insertAdjacentHTML('afterbegin', ICONS);

  const css = getComputedStyle(document.documentElement);
  const FADE = parseFloat(css.getPropertyValue('--motion-scene-fade')) || 0.3;
  const ZOOM = parseFloat(css.getPropertyValue('--motion-scene-exit-zoom')) || 0.075;
  const scenes = [...document.querySelectorAll('.scene')];

  let DURATION = window.REEL_DURATION || Math.max(...scenes.map(s => parseFloat(s.dataset.out)));
  if (window.TIMINGS) {
    const T = window.TIMINGS;
    DURATION = T.duration;
    T.scenes.forEach(([a, b], i) => {
      scenes[i].dataset.in = a; scenes[i].dataset.out = b;
      scenes[i].style.setProperty('--s', a + 's');
    });
    if (T.nope != null) scenes[0].style.setProperty('--nope', T.nope + 's');
  }
  // Background drifts across the whole video, whatever its length.
  for (const id of ['grid', 'b1', 'b2']) {
    const el = document.getElementById(id);
    if (el) el.style.animationDuration = DURATION + 's';
  }

  function render(t) {
    for (const s of scenes) {
      const a = parseFloat(s.dataset.in), b = parseFloat(s.dataset.out);
      let o = 0;
      if (s.classList.contains('cut')) {
        // Jump-cut format: hard on/off, no fade, no exit zoom.
        o = (t >= a && t < b) ? 1 : 0;
        s.style.opacity = o;
        s.style.visibility = o ? 'visible' : 'hidden';
        continue;
      }
      if (t >= a && t < b) o = a === 0 ? Math.min(1, (b - t) / FADE) : Math.min(1, (t - a) / FADE, (b - t) / FADE);
      s.style.opacity = o;
      s.style.visibility = o > 0 ? 'visible' : 'hidden';
      s.style.transform = (t > b - FADE && t < b) ? `scale(${1 + ((t - (b - FADE)) / FADE) * ZOOM})` : 'none';
    }
    // Flipbooks: <div class="flip" data-t0 data-t1> with child <img>s, one shown at a time.
    for (const f of document.querySelectorAll('.flip')) {
      const imgs = f.children, t0 = +f.dataset.t0, t1 = +f.dataset.t1;
      const k = Math.max(0, Math.min(imgs.length - 1, Math.floor((t - t0) / (t1 - t0) * imgs.length)));
      for (let i = 0; i < imgs.length; i++) imgs[i].style.visibility = i === k ? 'visible' : 'hidden';
    }
    for (const h of (window.reelHooks || [])) h(t);
    for (const anim of document.getAnimations()) {
      anim.pause();
      anim.currentTime = t * 1000;
    }
  }
  window.render = render;
  window.DURATION = DURATION;

  if (!location.search.includes('render')) {
    const start = performance.now();
    (function loop(now) {
      render(((now - start) / 1000) % DURATION);
      requestAnimationFrame(loop);
    })(start);
  } else {
    render(0);
  }
})();
