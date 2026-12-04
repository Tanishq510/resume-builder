# Reel 01 — "Meet createfreeresume.com" (~41s, 1080×1920, voiceover + music)

Built on the shared design system: see [`../REELS_STYLE_GUIDE.md`](../REELS_STYLE_GUIDE.md) and `../_system/`.

| Time | Scene | On-screen text |
|---|---|---|
| 0–3.4s | Hook | "Still paying to download your own resume?" → paywall card ($24.99/month) gets struck out → **NOPE.** |
| 3.4–6s | Brand | Meet **createfreeresume.com** — A resume builder that is actually 100% free. |
| 6–10s | 01 No sign-up | ✕ Email ✕ Password ✕ Account + real editor screenshot |
| 10–14s | 02 No paywall | Cursor clicks *Download PDF* → "Jordan_Lee_Resume.pdf ✓ Downloaded • $0.00" |
| 14–18s | 03 Private | "Your data stays yours." Saved in your browser by default · Resume stays on your device · We never sell your data · No AI rewriting your words |
| 18–21.6s | 04 Google Drive | Cursor clicks *Save to Google Drive* → "✓ Saved to My Drive" |
| 21.6–26s | 05 Cloud sync | "Start at work. Finish at home." Sign in with Google → resume moves from office desktop to home laptop |
| 26–28.6s | Extras | Upload old resume → auto-fill · 4 ATS templates · Live preview · Drag & drop · PDF/Markdown |
| 28.6–32s | CTA | Build yours free → createfreeresume.com · Link in bio |

(Scene times above are the original silent cut; scenes now stretch to follow the voiceover, see `timings.js`.)

## Voiceover (Kokoro TTS, voice `af_heart`, speed 1.15)
1. Still paying just to download your own resume? … Nope.
2. Meet createfreeresume.com. A resume builder that's actually free.
3. No sign-up. No email, no password. Just open it and start typing.
4. No paywall. Download your PDF free, as many times as you want.
5. It's private. Your resume stays in your browser, and we never sell your data.
6. Need a backup? Save it straight to Google Drive, in one click.
7. Sign in with Google, and continue on any computer, right where you left off.
8. Plus, auto-fill from your old resume, and pick an ATS-friendly template.
9. Build yours free, at createfreeresume.com. Link in bio!

## Music & SFX
Original track synthesized in `build_audio.py` (120 BPM, Am–F–C–G): noise riser under the hook, an impact on "Nope", and the beat drops on the brand reveal. It also adds whooshes on scene changes, pops, clicks and "ding" confirmations. Music ducks under the voice; the final mix is normalised to about −14 LUFS for Instagram.

## Suggested caption
> Stop paying to download your own resume 🙅
> createfreeresume.com is actually free:
> ✅ No sign-up
> ✅ No paywall, unlimited PDF downloads
> ✅ Private: saved in your browser
> ✅ Save to Google Drive
> ✅ Sign in to continue on any computer
> Link in bio 🔗
>
> #resume #resumetips #jobsearch #careertips #atsresume #freeresume #jobhunting #cv

## Re-render
```bash
python make_voiceover.py MODELS_DIR vo/   # only if the voiceover text changed
python build_audio.py vo/                 # writes timings.js + audio/mix.wav
node render.js                            # writes the MP4
```
Edit `reel.html` (open it in a browser to preview in real time).
