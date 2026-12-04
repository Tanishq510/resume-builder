"""Builds the reel's audio and scene timings.

  python3 build_audio.py <voiceover_dir>

<voiceover_dir> holds 0.wav ... 9.wav, one per line in voiceover.json
(generated with Kokoro TTS, voice af_heart, speed 1.15).

Writes:
  timings.js        scene in/out times that follow the voiceover (read by reel.html)
  audio/mix.wav     voiceover + original synthesized music + SFX, music ducked under voice
  audio/music.wav, audio/voice.wav, audio/sfx.wav  stems
All music and SFX are synthesized here from scratch, so there are no licensing issues.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)
TOK = json.load(open(os.path.join(HERE, '..', '_system', 'tokens.json')))
TM, MU, MX, VO = TOK['timing'], TOK['music'], TOK['mix'], TOK['voice']


def load(path):
    a, sr = sf.read(path, dtype="float32")
    if a.ndim > 1:
        a = a.mean(1)
    if sr != SR:
        a = resample_poly(a, SR, sr).astype(np.float32)
    return a


def add(buf, sig, t, gain=1.0):
    i = int(round(t * SR))
    if i < 0:
        sig, i = sig[-i:], 0
    n = min(len(sig), len(buf) - i)
    if n > 0:
        buf[i:i + n] += sig[:n] * gain


def filt(x, kind, f):
    return sosfilt(butter(2, f, btype=kind, fs=SR, output="sos"), x)


def env(n, a, d):
    """attack/decay envelope in seconds over n samples"""
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


# ---------------------------------------------------------------- timeline
vo_dir = sys.argv[1]
lines = [load(os.path.join(vo_dir, f"{i}.wav")) for i in range(10)]
L = [len(x) / SR for x in lines]

vo_at = []
# Scene 1: hook line, then "Nope." lands with the stamp
vo_at.append(0.2)
nope = 0.2 + L[0] + TM['nope-gap']
vo_at.append(nope)
scenes = [[0.0, round(nope + L[1] + 0.35, 3)]]
for k in range(2, 10):
    a = scenes[-1][1]
    vo_at.append(a + TM['vo-lead-in'])
    b = a + TM['vo-lead-in'] + L[k] + TM['vo-tail']
    scenes.append([round(a, 3), round(b, 3)])
duration = round(scenes[-1][1] + TM['end-hold'], 2)
scenes[-1][1] = duration + 1  # CTA holds to the end, no fade-out
with open(os.path.join(HERE, "timings.js"), "w") as f:
    f.write("window.TIMINGS = " + json.dumps({"duration": duration, "nope": round(nope - 0.05, 3), "scenes": scenes}) + ";\n")
print("duration", duration, "scenes", scenes)

N = int(duration * SR)
S = [s[0] for s in scenes]  # scene starts

# ---------------------------------------------------------------- voice
voice = np.zeros(N, np.float32)
for x, t in zip(lines, vo_at):
    add(voice, x, t)
voice = filt(voice, "highpass", VO["highpass-hz"])
voice /= np.abs(voice).max() + 1e-9
voice *= VO['peak']

# ---------------------------------------------------------------- music
BPM = MU['bpm']
beat = 60 / BPM
drop = S[MU['drop-on-scene']]                       # the beat drops on the brand reveal
end = duration


def note(m):
    return 440 * 2 ** ((m - 69) / 12)


def saw(f, n, detune=(0, -0.08, 0.08)):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for d in detune:
        ff = f * 2 ** (d / 12)
        ph = rng.random()
        out += 2 * ((t * ff + ph) % 1) - 1
    return out / len(detune)


def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 30)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    s[:200] += rng.standard_normal(200) * 0.3 * np.linspace(1, 0, 200)
    return s


def clap():
    n = int(0.25 * SR)
    s = np.zeros(n)
    for o in (0, 0.012, 0.024):
        k = int(o * SR)
        b = rng.standard_normal(n - k) * env(n - k, 0.001, 0.05 if o < 0.02 else 0.12)
        s[k:] += b
    return filt(filt(s, "highpass", 900), "lowpass", 6000) * 0.6


def hat(d=0.035):
    n = int(0.12 * SR)
    return filt(rng.standard_normal(n), "highpass", 7000) * env(n, 0.001, d)


# A minor, upbeat: Am - F - C - G (one bar each)
prog = [(c['root'], c['chord']) for c in MU['progression']]

music = np.zeros(N)
drums = np.zeros(N)
pump = np.ones(N)

K, C = kick(), clap()
nbeats = int((end - drop) / beat) + 1
for b in range(nbeats):
    t = drop + b * beat
    bar, pos = divmod(b, 4)
    root, chord = prog[bar % 4]
    add(drums, K, t, 0.9)
    # sidechain pump
    i = int(t * SR); n = int(0.3 * SR)
    seg = 1 - MU['sidechain-depth'] * np.exp(-np.arange(n) / SR / 0.08)
    j = min(n, N - i)
    if j > 0:
        pump[i:i + j] = np.minimum(pump[i:i + j], seg[:j])
    if pos in (1, 3):
        add(drums, C, t, 0.55)
    add(drums, hat(0.03), t + beat / 2, 0.35)
    add(drums, hat(0.015), t + beat / 4, 0.12)
    add(drums, hat(0.015), t + 3 * beat / 4, 0.12)
    # bass: offbeat 8ths
    for o in (0, 0.5):
        n = int(beat / 2 * SR)
        f = note(root - 24)
        tt = np.arange(n) / SR
        s = (np.sin(2 * np.pi * f * tt) + 0.35 * saw(f, n, (0,))) * env(n, 0.005, 0.18)
        add(music, filt(s, "lowpass", 400), t + o * beat, 0.5)
    # chord stabs on a syncopated pattern (per bar: 0, 1.5, 3 beats)
    if pos == 0:
        for o, ln in ((0, 0.4), (1.5, 0.4), (3, 0.35)):
            n = int(ln * SR)
            s = sum(saw(note(m), n) for m in chord) / 3
            s = filt(s, "lowpass", 2600) * env(n, 0.004, 0.22)
            add(music, s, t + o * beat, 0.32)
    # pluck arpeggio (the hook melody): 8ths up the chord
    arp = chord + [chord[0] + 12]
    for e in range(2):
        m = arp[(pos * 2 + e) % 4] + 12
        n = int(0.3 * SR); tt = np.arange(n) / SR
        s = (np.sin(2 * np.pi * note(m) * tt) + 0.3 * np.sin(4 * np.pi * note(m) * tt)) * env(n, 0.002, 0.09)
        add(music, s, t + e * beat / 2, 0.16)

music = music * pump + drums
# soft pad + riser under the hook (before the drop)
n = int(drop * SR)
tt = np.arange(n) / SR
pad = sum(saw(note(m), n) for m in [57, 60, 64, 69]) / 4
pad = filt(pad, "lowpass", 900) * np.minimum(1, tt / 0.6) * 0.18
add(music, pad, 0)
rise = rng.standard_normal(n)
lp = np.zeros(n)
# sweeping noise riser into the drop
for k in range(8):
    a, b = k * n // 8, (k + 1) * n // 8
    lp[a:b] = filt(rise, "bandpass", [300 + 600 * k, 900 + 1200 * k])[a:b]
add(music, lp * (tt / drop) ** 3 * 0.25, 0)
# outro fade
fade = int(MU['outro-fade'] * SR)
music[-fade:] *= np.linspace(1, 0, fade)

# ---------------------------------------------------------------- sfx
sfx = np.zeros(N)


def whoosh(d=0.45):
    n = int(d * SR); tt = np.arange(n) / SR
    x = rng.standard_normal(n)
    out = np.zeros(n)
    steps = 12
    for k in range(steps):
        a, b = k * n // steps, (k + 1) * n // steps
        fc = 400 * (12 ** (k / steps))
        out[a:b] = filt(x, "bandpass", [fc * 0.7, fc * 1.4])[a:b]
    return out * np.sin(np.pi * tt / d) ** 2


def impact():
    n = int(0.9 * SR); tt = np.arange(n) / SR
    f = 30 + 70 * np.exp(-tt * 12)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4)
    crack = filt(rng.standard_normal(n), "highpass", 1500) * env(n, 0.001, 0.05)
    return boom * 1.0 + crack * 0.5


def pop():
    n = int(0.08 * SR); tt = np.arange(n) / SR
    f = 300 + 900 * np.exp(-tt * 60)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.03)


def click():
    n = int(0.05 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2200 * tt) * env(n, 0.0005, 0.008) +
            filt(rng.standard_normal(n), "highpass", 3000) * env(n, 0.0005, 0.004) * 0.5)


def ding():
    out = np.zeros(int(1.0 * SR))
    for m, o in ((88, 0), (95, 0.09)):
        n = int(0.9 * SR); tt = np.arange(n) / SR
        s = (np.sin(2 * np.pi * note(m) * tt) + 0.25 * np.sin(2 * np.pi * note(m) * 2.01 * tt)) * env(n, 0.002, 0.28)
        k = int(o * SR); out[k:k + n] += s[:len(out) - k]
    return out


W, I, P, Cl, D = whoosh(), impact(), pop(), click(), ding()
for a in S[1:]:
    add(sfx, W, a - 0.3, 0.35)
add(sfx, I, nope - 0.05, 0.9)                 # NOPE stamp
add(sfx, P, S[1] + 0.25, 0.5)                 # logo pop
for o in (0.7, 0.85, 1.0):                    # S3 pills
    add(sfx, P, S[2] + o, 0.4)
add(sfx, Cl, S[3] + 1.95, 0.6)                # S4 click Download PDF
add(sfx, D, S[3] + 2.35, 0.35)                # downloaded
add(sfx, P, S[4] + 0.2, 0.5)                  # lock pop
for o in (1.3, 1.55, 1.8):                    # S5 checks
    add(sfx, P, S[4] + o, 0.35)
add(sfx, Cl, S[5] + 1.6, 0.6)                 # S6 click Drive
add(sfx, D, S[5] + 2.6, 0.35)                 # saved to drive
add(sfx, W, S[6] + 1.2, 0.3)                  # doc flies across
add(sfx, D, S[6] + 2.55, 0.35)                # synced
for o in (0.35, 0.6, 0.85, 1.1, 1.35):        # S8 list
    add(sfx, P, S[7] + o, 0.3)
add(sfx, P, S[8] + 0.1, 0.5)                  # CTA logo
add(sfx, P, S[8] + 0.8, 0.5)                  # CTA button

# ---------------------------------------------------------------- mix
# duck music under the voice
v_env = np.abs(voice)
win = int(0.12 * SR)
v_env = np.convolve(v_env, np.ones(win) / win, mode="same")
v_env = np.convolve((v_env > 0.02).astype(float), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
duck = 1 - MX['duck-depth'] * np.clip(v_env, 0, 1)

music /= np.abs(music).max() + 1e-9
sfx /= np.abs(sfx).max() + 1e-9
mix = voice * MX['voice-gain'] + music * MX['music-gain'] * duck + sfx * MX['sfx-gain']
mix /= max(1.0, np.abs(mix).max() / 0.95)

os.makedirs(os.path.join(HERE, "audio"), exist_ok=True)
for name, x in (("mix", mix), ("music", music * 0.5), ("voice", voice), ("sfx", sfx * 0.5)):
    sf.write(os.path.join(HERE, "audio", f"{name}.wav"), x.astype(np.float32), SR)
print("wrote audio/mix.wav")
