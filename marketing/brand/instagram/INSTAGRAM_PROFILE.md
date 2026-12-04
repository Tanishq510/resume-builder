# Instagram profile kit: createfreeresume.com

Built on the reel design tokens (`marketing/reels/_system/tokens.json`), so the profile, logo and reels all match.

---

## 1. Profile picture

| File | Look | Use |
|---|---|---|
| **`profile-badge.png`** ⭐ recommended | white resume icon + green ✓ on navy | Instagram / TikTok / YouTube avatar |
| `profile-tile.png` | navy doc on a white rounded tile (like the reel logo) | alternative avatar |
| `profile-light.png` | navy doc on white | light-background places (forms, docs, email signature) |

- Size: 1080×1080 PNG. Instagram crops it to a circle; all variants keep the icon inside the safe circle.
- Why the badge version: it's the most readable at feed size (≈110px), and the ✓ says "done / ready".

**Wordmarks** (transparent PNG, 1800×400)
- `wordmark-on-dark.png`: white text, for dark backgrounds.
- `wordmark-on-light.png`: navy text, for light backgrounds.
- Use them for reel end cards, YouTube banners, LinkedIn, or the website OG image.

**Re-render after a token change**
```bash
node marketing/brand/instagram/render_logo.js
```

---

## 2. Profile fields

| Field | Value | Why |
|---|---|---|
| **Username** | `@createfreeresume` (fallback: `@createfreeresume.app`, `@createfreeresumes`) | matches the domain |
| **Name** (searchable, max 64) | `Free Resume Builder \| No Sign-up` | Instagram search indexes the *Name* field, so put keywords here, not the brand |
| **Category** | Website (or "Software") | |
| **Link** | `https://createfreeresume.com/?utm_source=instagram&utm_medium=social&utm_campaign=bio` | shows Instagram traffic separately in Google Analytics |
| **Link title** | `Build your resume free` | |

---

## 3. Bio options (max 150 characters)

**Option A: feature list** ⭐ recommended · 141 chars
```
📄 Free ATS-friendly resume builder
🚫 No sign-up · No paywall
🔒 Private: saved in your browser
☁️ Google Drive & cloud save
👇 Build yours free
```

**Option B: hook first** (matches reel #1's hook) · 139 chars
```
Stop paying to download your own resume 🙅
✅ 100% free · No sign-up
✅ Private by default
✅ PDF, Google Drive & cloud save
👇 Start in seconds
```

**Option C: short & punchy** (good if you'll also post job-search tips) · 125 chars
```
Free resume builder + job-search tips 📄
No sign-up. No paywall. No catch.
Your data stays in your browser 🔒
👇 Make yours free
```

**Claim check** (same rules as the reels style guide)
- ✅ "Private: saved in your browser" / "Private by default": true for anyone who doesn't sign in.
- ❌ Don't write "no tracking" (the site uses Google Analytics).
- ❌ Don't write "never leaves your device" (cloud save exists).

---

## 4. Story highlights (suggested)

| Highlight | What goes in |
|---|---|
| **Start** | reel #1 + a 3-step "how it works" |
| **Templates** | Modern · Classic · Minimal · Compact |
| **Privacy** | browser storage, optional sign-in, we never sell data |
| **Tips** | ATS tips from `src/lib/faq.ts` |
| **FAQ** | "Is it really free?", "Do I need an account?" |

Covers: same navy stage + white line icons from `reel.js`, so they match the profile picture.
