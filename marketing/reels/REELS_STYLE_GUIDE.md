# createfreeresume.com: Reels Style Guide & Design Tokens

> One system for every Instagram Reel / Short / TikTok we make.
> **Rule #1:** never hard-code a colour, size, timing or audio level in a reel. Use a token.

---

## 1. Where things live

```
marketing/reels/
├── REELS_STYLE_GUIDE.md      ← this file
├── _system/                  ← shared by every reel (edit with care)
│   ├── tokens.json           ← SOURCE OF TRUTH (visual + motion + audio + export)
│   ├── tokens.css            ← generated from tokens.json (never edit by hand)
│   ├── build_tokens.py       ← regenerates tokens.css
│   ├── components.css        ← backgrounds, type styles, cards, pills, keyframes…
│   └── reel.js               ← icons, scene engine, render(t), preview playback
└── 01-intro/                 ← one folder per reel
    ├── reel.html             ← the scenes (only content + timing here)
    ├── voiceover.json        ← one line per scene
    ├── make_voiceover.py     ← Kokoro TTS → vo/0.wav … n.wav
    ├── build_audio.py        ← timings.js + music + SFX + mix
    ├── render.js             ← frames → MP4
    ├── timings.js            ← generated
    └── assets/               ← real app screenshots
```

**Starting reel 02:**
- Copy `01-intro/` to `02-<topic>/`.
- Keep the scripts as they are; they read `_system/tokens.json`.
- Change only `reel.html`, `voiceover.json`, `assets/` and the SFX cue list in `build_audio.py`.

**Changing a token:**
```bash
python3 marketing/reels/_system/build_tokens.py
```
Every reel picks up the change on its next render.

---

## 2. Brand & messaging rules

**Personality**
- Confident.
- A little cheeky, e.g. the "NOPE." stamp.
- Always honest.
- Talk like a friend who found a great free tool, not like an ad.

**Core promises** (use these words consistently)

| Promise | ✅ Say | ❌ Never say |
|---|---|---|
| Free | "100% free", "no paywall", "download free, unlimited" | "free trial", "freemium" |
| No sign-up | "No sign-up. No email, no password." | "no account ever" (sign-in exists, it's just optional) |
| Privacy | "Saved in your browser **by default**", "we never sell your data" | "no tracking" (the site uses Google Analytics), "never leaves your device" (it does once you sign in) |
| Cloud | "Sign in with Google to save to the cloud & continue on any computer" | "automatic sync" without mentioning sign-in |
| Google Drive | "Save straight to Google Drive in one click" | Google logo / Drive logo artwork |
| AI | "No AI rewriting your words" | "AI-powered" |

**Before publishing**
- Re-check every claim against the live site and `src/lib/faq.ts`.
- If a feature changes, update this table first.

---

## 3. Canvas & safe zones

| Token | Value | Meaning |
|---|---|---|
| `canvas.width × height` | 1080 × 1920 | 9:16 vertical |
| `canvas.fps` | 30 | |
| `canvas.padding-x` | 80px | left/right margin for all text |
| `canvas.safe-top` | 250px | Instagram top UI; content of `.scene.top` starts here |
| `canvas.safe-bottom` | 320px | caption/buttons overlay; keep **no text** in the bottom 320px |
| `canvas.content-max-width` | 920px | widest card/screenshot |

```
┌──────────────────────┐ 0
│   IG header (avoid)  │
├──────────────────────┤ 250  ← kicker / headline start
│                      │
│   headline           │
│   body               │
│   visual / mockup    │
│                      │
├──────────────────────┤ 1600
│ IG caption (avoid)   │
└──────────────────────┘ 1920
```

- Centred scenes (`.scene`) are fine; just keep the lowest element above y≈1600.
- Use `.scene.top` when a scene has a big visual under the headline.

---

## 4. Colour tokens

**Background: always the same dark navy stage**

| Token | Value | Use |
|---|---|---|
| `--color-bg-base` | `#0b1120` | page edge |
| `--color-bg-surface` | `#0f172a` | gradient middle (matches the site's OG image) |
| `--color-bg-raised` | `#1e293b` | gradient centre highlight |
| `--color-grid-line` | slate @ 7% | moving grid |
| `--color-glow-primary` | `#2563eb` | blue blob |
| `--color-glow-secondary` | `#10b981` | green blob |

**Text**

| Token | Value | Use |
|---|---|---|
| `--color-text-primary` | `#f8fafc` | headlines |
| `--color-text-strong` | `#e2e8f0` | pills, device labels |
| `--color-text-secondary` | `#cbd5e1` | body / sub-lines |
| `--color-text-muted` | `#94a3b8` | "Link in bio", fine print |

**Meaning colours** (each one has a single job)

| Token | Value | Job | Example |
|---|---|---|---|
| `--color-accent` | `#60a5fa` | **the one highlighted word** in a headline, kickers | "your own **resume?**", ".**com**" |
| `--color-success` | `#34d399` | wins, privacy, confirmations | "✓ Downloaded • $0.00", "stays **yours.**" |
| `--color-success-solid` | `#10b981` | check-mark circles | `.check` |
| `--color-danger` | `#ef4444` | the competitor / the problem only | ✕ pills, strike-through, NOPE stamp |
| `--color-warning` | `#b45309` | competitor paywall labels | "🔒 UPGRADE TO DOWNLOAD" |

**Rules**
- At most **one accent word per headline**.
- ✅ "Start at work. **Finish at home.**"
- ❌ "**Start** at work. **Finish** at **home**."
- Red is never used for our product, only for what we replace.
- Light surfaces (cards, browser frames) use `--color-card-*` / `--color-chrome-*`, so screenshots look like the real site.

---

## 5. Typography tokens

**Fonts**
- `--font-family-display` = Inter Display. Used for everything readable.
- `--font-family-mono` = JetBrains Mono. Used only for kickers ("01", "MEET").

| Class | Token set | Size / weight | Use | Max length |
|---|---|---|---|---|
| `.display` (`.h1`) | `type.display` | 118 / 800, −3 tracking | scene headline | 2–3 words per line, ≤ 3 lines |
| `.title` (`.h2`) | `type.title` | 92 / 800, −2 tracking | longer headline | ≤ 4 words per line, ≤ 2 lines |
| `.body` (`.sub`) | `type.body` | 46 / 500 | supporting line | ≤ 12 words, ≤ 2 lines |
| `.row` | `type.list` | 50 / 700 | checklist items | ≤ 6 words |
| `.status` | `type.status` | 40 / 700 green | confirmations | starts with "✓" |
| `.pill` | `type.pill` | 38 / 600 | tags (Email / Password) | 1 word |
| `.kicker` | `type.kicker` | 34 / 600 mono, +4 tracking, caps | scene number "01"…"05", "MEET" | 1 word |
| `.label` | `type.label` | 30 / 700 caps | in-card labels | ≤ 4 words |

**Rules**
- Headlines end with a full stop for punch: "No sign-up." "No paywall."
- Use `<br/>` to control line breaks; never let one word wrap alone.
  - ✅ "actually<br/>**100% free.**"
  - ❌ "A resume builder that is actually 100% / free."
- Number the feature scenes with kickers `01`–`0n`, so viewers feel progress.

---

## 6. Spacing, radius, shadow

**Spacing scale** (`--space-*`)

| 2xs | xs | sm | md | lg | xl | 2xl | 3xl |
|---|---|---|---|---|---|---|---|
| 12 | 18 | 26 | 34 | 46 | 60 | 70 | 90 |

- headline → body: `sm` (26)
- body → pills: `lg` (46)
- body → mockup: `2xl` (70)
- hook headline → card: `3xl` (90)

**Radius:** `sm 12` · `md 20` (stamp) · `browser 28` · `card 32` · `logo 44` · `pill 999`

**Shadows**

| Token | Use |
|---|---|
| `--shadow-card` | white cards |
| `--shadow-browser` | browser mockups |
| `--shadow-float` | flying doc chip |
| `--shadow-glow-accent` | logo tile |
| `--shadow-glow-cta` | CTA button |
| `--shadow-glow-success` | lock badge |

---

## 7. Component library (`components.css`)

Copy these snippets. `--s` is the scene start time, so every delay is relative to its own scene.

**Scene shell**
```html
<section class="scene top" data-in="0" data-out="4" style="--s:0s">
  <div class="kicker a" style="animation: fadeIn .4s calc(var(--s) + .05s) both">01</div>
  <div class="h1 a" style="animation: fadeUp .6s calc(var(--s) + .1s) both">No sign-up.</div>
  <div class="sub a" style="margin-top: 26px; animation: fadeUp .6s calc(var(--s) + .3s) both">Open the site and start typing.</div>
</section>
```
`data-in` / `data-out` are overwritten by `timings.js` once the voiceover exists.

**Main components**

| Component | Markup | When to use |
|---|---|---|
| Problem pill | `<div class="pill"><span class="x">…#i-x…</span>Email</div>` | things we remove |
| Check row | `<div class="row"><span class="check">…#i-check…</span>Text</div>` inside `.stack` | feature lists |
| Browser mockup | `<div class="browser"><div class="bar"><span class="dot"></span>×3<span class="url">🔒 createfreeresume.com</span></div><img src="assets/…"></div>` | showing the real app |
| Card | `<div class="card">…</div>` | screenshots, paywall card |
| Success toast | `<div class="toast">…<div class="status">✓ Downloaded • $0.00</div></div>` | result of an action |
| Stamp | `<div class="stamp a" style="animation: slam .3s var(--nope) both">NOPE.</div>` | hook punchline (once per reel) |
| Cursor | `<svg class="a" width="90" height="90"><use href="#i-cursor"/></svg>` + `cursorMove`, then `click` | demoing a click |
| Highlight | `<div class="highlight a" style="… animation: hl .2s …">` | menu row being clicked |
| Logo tile | `<div class="logo"><svg width="120" height="120"><use href="#i-doc"/></svg></div>` | brand reveal + CTA |
| CTA button | `<div class="cta a loop" style="animation: pulse 1.1s … 3 both">createfreeresume.com</div>` | last scene only |
| Device | `.device-screen` + `.device-neck` + `.device-foot` | multi-device stories |
| Doc chip | `<div class="doc-chip">…#i-doc…</div>` | a resume moving somewhere |

**Icons** (injected by `reel.js`)
- `#i-check`, `#i-x`, `#i-doc`, `#i-lock`, `#i-cloud`, `#i-cursor`, `#i-monitor`
- Add new icons there, in the same 24×24, round-cap line style.

**Screenshots**
- Always capture the real app with Playwright: viewport 1440×900, `deviceScaleFactor: 2`.
- Click "Skip" on the onboarding.
- Hide the Next.js dev badge: `nextjs-portal{display:none}`.
- Use the sample data ("Jordan Lee"); never real user data.

---

## 8. Motion tokens

| Token | Value | Use |
|---|---|---|
| `--motion-ease` | `cubic-bezier(0.16, 1, 0.3, 1)` | **all** entrances (enforced by `.a`) |
| `--motion-dur-instant` | 0.2s | highlights, colour changes |
| `--motion-dur-fast` | 0.3s | stamps, strikes, scene fades |
| `--motion-dur-base` | 0.6s | text entrances |
| `--motion-dur-slow` | 0.8s | mockups / cards rising in |
| `--motion-stagger` | 0.25s | headline line → line, list items |
| `--motion-stagger-tight` | 0.15s | pills in a row |
| `--motion-scene-fade` | 0.3s | cross-fade between scenes |
| `--motion-scene-exit-zoom` | +7.5% | outgoing scene pushes toward camera |
| `--motion-enter-offset` | 70px | distance `fadeUp` travels |

Loops (`pulse`) use `.a.loop` to get ease-in-out instead.

**Motion vocabulary** (one meaning per animation)

| Keyframe | Means | Example |
|---|---|---|
| `fadeUp` | default text entrance | headlines, rows |
| `fadeIn` | quiet entrance | kickers, fine print |
| `pop` | object appears / is added | logo, pills, cloud |
| `riseIn` | big visual enters | browser, cards |
| `strike` + `shake` + `slam` | rejecting the old way | paywall card → NOPE. |
| `cursorMove` → `click` → `hl` | user action | Download PDF |
| `fall` | result lands | PDF toast |
| `flyUp` / `flyRight` | data moving | to Drive / between devices |
| `ring` | trust / safety pulse | lock badge |
| `pulse` | call to action | CTA button only |

**Choreography inside a scene** (seconds after `--s`)
1. `0.05`: kicker
2. `0.1`: headline (then `+0.25` per extra line)
3. `0.3`: body
4. `0.6–1.0`: visual
5. `≥1.1`: interaction (cursor, click)
6. `+0.3` after the click: result toast

Everything should have landed **before the voiceover line ends**.

---

## 9. Reel structure template

| # | Scene | Length | Content pattern |
|---|---|---|---|
| 1 | **Hook** | ≤ 3.7s | question about the pain + visual of the bad alternative + punchline ("Nope.") |
| 2 | **Brand** | ~4.5s | kicker "MEET" → logo pop → domain with ".com" in accent → 1-line promise |
| 3…n | **Feature** | ~4–5s each | kicker `0n` → 2–3 word headline → 1 sub-line → real-UI proof → result |
| n+1 | **Extras** | ~4.5s | "And that's not all…" + max 5 check rows |
| last | **CTA** | ~5–6s | logo → "Build yours free." → 3-word recap → pulsing domain button → "🔗 Link in bio" |

- Target length: **25–45s** (`timing.target-length-*`).
- One idea per scene; if a scene needs two sentences on screen, split it.

**Ideas for future reels in the same structure**
- *"Upload your old resume → done in 60 seconds"*: hook "Retyping your resume? Stop."
- *"Pick the right template"*: Modern vs Classic vs Minimal vs Compact, one per scene.
- *"Is your resume ATS-proof?"*: single column, standard headings, no tables.
- *"Tailor it for every job"*: duplicate, edit, download a fresh PDF.

---

## 10. Voiceover

| Token | Value |
|---|---|
| `voice.engine` | Kokoro-82M v1.0 (ONNX), Apache-2.0, OK for commercial use |
| `voice.voice` | `af_heart` (warm, friendly US female). Keep it for every reel so the brand has one voice |
| `voice.speed` | 1.15 |
| `timing.vo-lead-in` | 0.25s after a scene starts |
| `timing.vo-tail` | 0.4s of breathing room after the line |
| `timing.nope-gap` | 0.3s pause before the punchline |

**Writing for the voice**
- One line per scene, ≤ 16 words, ~3–5s.
- Spell the domain phonetically in `voiceover.json`: `"create free resume dot com"`.
  - It's written `createfreeresume.com` on screen.
- Put the punchline in its own line (e.g. `"Nope."`) so `build_audio.py` can sync the stamp to it.
- Voice and screen should say *the same idea in different words*.
  - Screen: "No paywall."
  - Voice: "Download your PDF free, as many times as you want."
- End every reel with: "…at create free resume dot com. Link in bio!"

---

## 11. Music & sound effects

**Music** (`music.*`, synthesized in `build_audio.py`, no licensing)
- 120 BPM, A minor, Am–F–C–G, one bar each.
- Hook: pad + noise riser only.
- Beat **drops on scene `music.drop-on-scene` (1 = brand reveal)**.
- Kick on every beat, clap on 2 & 4, off-beat hats, pumping bass, chord stabs, pluck arpeggio.
- 1s outro fade.

**SFX vocabulary** (event → sound)

| Event | Sound | Gain |
|---|---|---|
| scene change | whoosh, peaks 0.3s before the cut | 0.35 |
| punchline / stamp | impact (sub boom + crack) | 0.9 |
| pill / check / logo appears | pop | 0.3–0.5 |
| cursor click | click | 0.6 |
| success toast | two-note ding | 0.35 |
| object flies between places | whoosh | 0.3 |

**Mix** (`mix.*`)

| Setting | Value |
|---|---|
| voice | 1.0 |
| music | 0.42 |
| SFX | 0.45 |
| ducking | music drops 60% under the voice |
| loudness | normalised to **−14 LUFS**, true peak −1.5 dB |

---

## 12. Export

| Setting | Value |
|---|---|
| Video | H.264 (`libx264`), CRF 18, preset slow, `yuv420p`, 30 fps |
| Audio | AAC 192k stereo |
| Container | MP4 with `+faststart` |
| File name | `createfreeresume-<topic>-reel.mp4` |

**Pipeline**
```bash
python make_voiceover.py MODELS_DIR vo/
python build_audio.py vo/
node render.js
```

---

## 13. QA checklist (before posting)

- [ ] Every claim matches the live site (section 2 table).
- [ ] No text in the bottom 320px or top 250px of a scene.
- [ ] Max one accent-coloured word per headline; red only for "the old way".
- [ ] All animations finish before the scene's voice line ends.
- [ ] Punchline stamp lands on the spoken word.
- [ ] No hard-coded hex / px / seconds in `reel.html` beyond layout positions.
  - Check with: `grep -nE "#[0-9a-f]{3,6}|rgba" reel.html` (should print nothing).
- [ ] Contact-sheet check: pull 6–8 frames with `ffmpeg -ss <t> -frames:v 1` and look at them.
- [ ] Loudness ≈ −14 LUFS: `ffmpeg -i out.mp4 -af ebur128 -f null -`.
- [ ] Watched once with sound on a phone.

---

## 14. Prompt template for the next reel

> Make reel `0X-<topic>` for createfreeresume.com following `marketing/reels/REELS_STYLE_GUIDE.md`.
> - Topic: \<e.g. upload an old resume to auto-fill\>
> - Hook idea: \<pain point\>
> - 3–4 feature scenes: \<list\>
> - Use real app screenshots; same voice, music and tokens; 25–45s.

---

## 15. Format B: Jump-cut reel (10–18s, faceless)

Reference: `02-jumpcut/`. A different "clip" for the hook, a hard cut, then real product shots cut on the beat.

**Structure** (120 BPM, so 1 beat = 0.5s)

| Time | Part | Rules |
|---|---|---|
| 0–2s | **Hook A** | relatable POV caption + the *bad alternative* (generic, unbranded paywall UI on a light background) |
| 2–3s | **Hook B** | punch-in (`punch`) on the pain point (the price) + a second caption |
| 2.92s | **Flash cut** | `.flash` white frame + impact; the beat drops at 3.0s |
| 3–11.5s | **Product** | one `.scene.cut` per shot, **1 cut every 2 beats** (1s); rapid sequences 1 beat each (template flick) |
| last 3s | **End card** | badge logo, domain caption, "free · no sign-up · private by default", "link in bio" |

**Shots**
- Always **real screenshots** recorded with `capture.js` (dev server on :3000).
- Typing = a flipbook of real per-keystroke frames.
- Each shot is one line in the `SHOTS` array: `{ t, cap, img|flip, crop, click?, row?, chip? }`.
- Crops are in CSS px of the 1440×900 screenshot; panel width 1000.
- Every cut gets `bump` (scale 1.06 → 1 in 0.15s); every shot gets a slow `push` (+5%).

**Creator captions** (`.cap`)
- Inter Display 900, 84px, white, 11px black outline, one `.hl` yellow word.
- Lowercase, conversational, ≤ 6 words, max 2 lines, no emoji (the outline breaks them).
  - ✅ `no sign-up.<br/><hl>just type.</hl>`
  - ❌ `No Sign-Up Required To Use Our Free Resume Builder`

**Sound** (`audiolib.py`, no voiceover)
- Before the drop: drone + clock ticks counting into 3.0s.
- Paywall: click → error buzz + jolt.
- Punch-in: 808 boom. Then a riser, and an impact on the flash.
- Product: small whoosh on every cut, key clacks on every typed frame, click + ding on actions.
- Mix: music 0.55, SFX 0.5, normalised to −14 LUFS on export.

---

## 16. Format C: "How to" tutorial series (30–40s each, voiceover)

Reference: `howto/01-get-started/` … `howto/05-any-computer/`. Each episode is a real screen recording of the app, cropped into a panel under a step header. A voiceover explains it.

**The series** (5 parts, every feature covered once)

| Part | Folder | Covers |
|---|---|---|
| 1 | `01-get-started` | no sign-up, quick tour, import an old PDF, sample data / clear all |
| 2 | `02-fill-in` | personal details, experience, education, skills groups, projects, certificates, achievements |
| 3 | `03-look-right` | 4 templates, live preview, rename headings, collapse + drag to reorder (arrows on phone) |
| 4 | `04-download` | PDF, Markdown, Save to Google Drive, autosave in the browser |
| 5 | `05-any-computer` | Sign in with Google, Save to account + sync status, dashboard (new / preview / rename / delete), other computer |

**Structure** (built automatically by `_system/tutorial.js`)
- **Intro card:** badge logo, `How to · Part n/5`, display title, step dots.
- **Steps:** 2–5 steps, each with 1–4 shots (hard cuts). The header shows series · dots · `Step N` · title with one `.hl` word.
- **Outro:** "Up next" + next part (or "That's everything" on the last part), the CTA pill, then "link in bio · follow for part n+1".
- **Length:** must stay under 60s. `tutorial_build.py` warns above 59.5s. Aim for 30–40s.

**Episode file** (`episode.js`, the only file you write besides `capture.js`)
```js
window.EPISODE = { part, of, title, intro_vo, outro_vo, next,
  steps: [ { title, vo, shots: [ { img | flip, crop | focus (+minW, aspect, pad), click?, row?, ding?, w? } ] } ] };
```
- `img`: a single screenshot.
- `flip`: a typing flipbook (`prefix_00.png…`).
- `crop`: `[x,y,w,h]` in CSS px of the 1440×900 screenshot.
- `focus`: box key(s); the camera auto-zooms onto them (`minW` default 480).
- `click`: the cursor glides in and clicks at 0.55s.
- `row`: accent outline lights up on that click.
- `ding`: success chime.
- **Readability rule:** text in the panel must be legible on a phone. If a crop is wider than about 700 CSS px, zoom in.

**Recording** (`capture.js`, uses `_system/capture-lib.js`)

Start the mock server:
```bash
node marketing/reels/_system/mock/mock-supabase.js
```

Start the app against the mock:
```bash
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=dummy npx next dev -p 3000
```

- `start(dir, { signedIn, driveDemo })`:
  - `signedIn` fakes a session for the DEMO user "Priya Sharma". It's a mock, so no real account or data is involved.
  - `driveDemo` fakes the Drive API responses.
- Helpers:
  - `C.shot(name)`: take a screenshot.
  - `C.box(key, locator)`: record an element's position for cursors and crops.
  - `C.typeFrames(locator, text, prefix)`: per-keystroke flipbook.
  - `C.scrollTo(locator)`
- Restart the mock before recording. It keeps saved resumes in memory, so a second run shows duplicates.
- Only demo data on screen: no real names, emails or Drive accounts.

**Build and render**
```bash
python3 _system/tutorial_build.py howto/0N-x --models <kokoro_models>
```
```bash
node _system/render.js $PWD/howto/0N-x $PWD/howto/0N-x/createfreeresume-howto-N-x.mp4
```
- `tutorial_build.py` generates the voiceover, `timings.js` and `audio/mix.wav`. Add `--skip-vo` to reuse the existing voiceover.
- `render.js` renders 30fps 1080×1920 and normalises the audio to −14 LUFS.

**Voiceover style**
- One sentence or two per step: say the action, then the benefit.
  - ✅ "Hit Download, then Download PDF. You get a clean, ATS-friendly PDF, with no watermark."
  - ❌ "In this section we will now look at the various export options available."
- Spell out tricky words for TTS: "A T S", "P D F", "create free resume dot com".
- End every part except the last with "Next up, part N: … Follow, so you don't miss it."
