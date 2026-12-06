"""Format C build step: voiceover -> timings -> music + SFX mix.

  python3 tutorial_build.py <episode_dir> --models <kokoro_models_dir>

Reads <episode_dir>/episode.js (window.EPISODE = {...JSON...};)
Writes <episode_dir>/vo/*.wav, timings.js (window.TUT_TIMINGS) and audio/mix.wav.
Kokoro models: onnx/model.onnx + voices/<voice>.bin from
huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX (pass --skip-vo to reuse vo/).
"""
import argparse, json, os, re, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audiolib import *  # noqa: F401,F403

ap = argparse.ArgumentParser()
ap.add_argument("episode")
ap.add_argument("--models", default=os.environ.get("KOKORO_MODELS", ""))
ap.add_argument("--skip-vo", action="store_true")
args = ap.parse_args()

D = os.path.abspath(args.episode)
src = open(os.path.join(D, "episode.js")).read()
E = json.loads(re.sub(r"^\s*window\.EPISODE\s*=\s*|;\s*$", "", src.strip()))
boxes_src = open(os.path.join(D, "assets", "boxes.js")).read()
BOXES = json.loads(re.sub(r"^\s*window\.BOXES\s*=\s*|;\s*$", "", boxes_src.strip()))
TT, TM, VO_T = TOKENS["tutorial"], TOKENS["timing"], TOKENS["voice"]

lines = [E["intro_vo"]] + [s["vo"] for s in E["steps"]] + [E["outro_vo"]]
vo_dir = os.path.join(D, "vo")

# ---------------------------------------------------------------- voiceover
if not args.skip_vo:
    from kokoro_onnx import Kokoro
    import soundfile as sf
    M, voice = args.models, VO_T["voice"]
    npz = os.path.join(M, "voices.npz")
    np.savez(npz, **{voice: np.fromfile(os.path.join(M, voice + ".bin"), dtype=np.float32).reshape(-1, 1, 256)})
    k = Kokoro(os.path.join(M, "model.onnx"), npz)
    os.makedirs(vo_dir, exist_ok=True)
    for i, text in enumerate(lines):
        a, sr = k.create(text, voice=voice, speed=VO_T["speed"])
        sf.write(os.path.join(vo_dir, f"{i}.wav"), a, sr)
        print(f"  vo {i}: {len(a) / sr:.2f}s  {text}")

vo = [load(os.path.join(vo_dir, f"{i}.wav")) for i in range(len(lines))]
L = [len(x) / SR for x in vo]
lead, tail = TM["vo-lead-in"], TM["vo-tail"]

# ---------------------------------------------------------------- timings
t = 0.0
vo_at = []
intro_end = max(TT["intro-min"], lead + L[0] + tail)
vo_at.append(lead)
timings = {"intro": [0.0, round(intro_end, 3)], "steps": []}
t = intro_end
for i, step in enumerate(E["steps"]):
    n = len(step["shots"])
    dur = max(lead + L[i + 1] + tail, TT["min-shot"] * n)
    vo_at.append(t + lead)
    w = [s.get("w", 1) for s in step["shots"]]
    shots, a = [], t
    for wi in w:
        b = a + dur * wi / sum(w)
        shots.append([round(a, 3), round(b, 3)])
        a = b
    timings["steps"].append({"t": [round(t, 3), round(t + dur, 3)], "shots": shots})
    t += dur
vo_at.append(t + lead)
end = t + lead + L[-1] + tail + TM["end-hold"]
timings["outro"] = [round(t, 3), round(end, 3)]
timings["duration"] = round(end, 2)
open(os.path.join(D, "timings.js"), "w").write("window.TUT_TIMINGS = " + json.dumps(timings) + ";\n")
print(f"  duration {timings['duration']}s")
if timings["duration"] > 59.5:
    print("  WARNING: over 60s, trim the voiceover")

# ---------------------------------------------------------------- audio
N = int(end * SR)
voice = buf(end)
for x, at in zip(vo, vo_at):
    add(voice, x, at)
voice = norm(filt(voice, "highpass", VO_T["highpass-hz"]), VO_T["peak"])

music, drums = beat(end, 0.0, full=False)
music = norm(music + drums * 0.7)
fade = int(TOKENS["music"]["outro-fade"] * SR)
music[-fade:] *= np.linspace(1, 0, fade)

sfx = buf(end)
add(sfx, pop(), 0.05, 0.5)                                   # intro badge
for si, (step, st) in enumerate(zip(E["steps"], timings["steps"])):
    add(sfx, whoosh(0.3), st["t"][0] - 0.15, 0.3)            # new step
    for s, (a, b) in zip(step["shots"], st["shots"]):
        if a != st["t"][0]:
            add(sfx, whoosh(0.2), a - 0.1, 0.12)             # cut inside a step
        if s.get("click"):
            add(sfx, click(), a + TT["click-at"], 0.7)
        if s.get("ding"):
            add(sfx, ding(), a + TT["click-at"] + 0.35, 0.3)
        if s.get("flip"):
            n = BOXES[s["flip"] + "__frames"]
            t1 = b - 0.2
            for k_ in range(1, n):
                add(sfx, key(), a + k_ * (t1 - a) / n, 0.4)
add(sfx, whoosh(0.3), timings["outro"][0] - 0.15, 0.3)
add(sfx, pop(), timings["outro"][0] + 0.05, 0.5)

mix = voice * TOKENS["mix"]["voice-gain"] + music * TT["music-gain"] * duck(voice) + norm(sfx) * TT["sfx-gain"]
write(os.path.join(D, "audio", "mix.wav"), norm(mix, 0.95))
print("  wrote audio/mix.wav")
