"""Audio for reel 02 (jump-cut): music + SFX, no voiceover.

  python3 build_audio.py     -> audio/mix.wav  (render.js picks it up)

Cue times mirror the SHOTS list in reel.html. Sounds come from _system/audiolib.py.
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "_system"))
from audiolib import *  # noqa: E402,F403

HERE = os.path.dirname(os.path.abspath(__file__))
LENGTH, DROP = 14.5, 3.0
CUTS = [3.0, 4.0, 5.5, 6.5, 7.0, 7.5, 8.0, 8.5, 9.5, 10.5, 11.5]
TYPING = [(4.0, 5.4, 13), (5.5, 6.4, 16)]           # (t0, t1, frames) flipbooks
CLICKS = [(9.0, 9.1), (10.0, 10.1), (11.0, None)]   # (click, ding)

# ---- music: tension before the drop, groove after
music, drums = beat(LENGTH, DROP)
pre = buf(LENGTH)
add(pre, drone(DROP), 0)
for k in range(1, 7):                                 # clock ticks counting into the drop
    add(pre, tick(), DROP - k * 0.5, 0.5)
music = norm(music + drums) * 0.85 + pre
fade = int(1.0 * SR); music[-fade:] *= np.linspace(1, 0, fade)

# ---- sfx
sfx = buf(LENGTH)
add(sfx, click(), 0.95, 0.7)          # click "Download PDF"
add(sfx, error_buzz(), 1.1, 0.5)      # paywall appears
add(sfx, impact(), 1.12, 0.35)        # screen jolt
add(sfx, boom808(), 2.0, 0.9)         # punch-in on the price
add(sfx, whoosh(0.3), 1.85, 0.4)
add(sfx, riser(0.9), 2.05, 0.5)       # build into the cut
add(sfx, impact(), 2.95, 1.0)         # white flash / hard cut
for c in CUTS[1:]:
    add(sfx, whoosh(0.22), c - 0.12, 0.18)
for t0, t1, n in TYPING:
    for k in range(1, n):
        add(sfx, key(), t0 + k * (t1 - t0) / n, 0.45)
for c, d in CLICKS:
    add(sfx, click(), c, 0.7)
    if d:
        add(sfx, ding(), d, 0.35)
add(sfx, impact(), 11.5, 0.45)        # end card
add(sfx, pop(), 11.5, 0.5)
add(sfx, pop(), 12.2, 0.5)

mix = music * 0.55 + norm(sfx) * 0.5
mix = norm(mix, 0.95)
write(os.path.join(HERE, "audio", "mix.wav"), mix)
print("wrote audio/mix.wav", round(len(mix) / SR, 2), "s")
