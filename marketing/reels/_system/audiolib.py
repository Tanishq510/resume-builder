"""Shared synth + mixing helpers for reel audio (no samples, no licensing).

All instruments / SFX here are the house sound palette described in
REELS_STYLE_GUIDE.md section 11. Levels and tempo come from tokens.json.
"""
import json, os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
TOKENS = json.load(open(os.path.join(HERE, "tokens.json")))
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- basics
def buf(seconds):
    return np.zeros(int(seconds * SR))


def add(b, sig, t, gain=1.0):
    i = int(round(t * SR))
    if i < 0:
        sig, i = sig[-i:], 0
    n = min(len(sig), len(b) - i)
    if n > 0:
        b[i:i + n] += sig[:n] * gain


def filt(x, kind, f):
    return sosfilt(butter(2, f, btype=kind, fs=SR, output="sos"), x)


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def note(m):
    return 440 * 2 ** ((m - 69) / 12)


def saw(f, n, detune=(0, -0.08, 0.08)):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for d in detune:
        out += 2 * ((t * f * 2 ** (d / 12) + rng.random()) % 1) - 1
    return out / len(detune)


def load(path):
    a, sr = sf.read(path, dtype="float32")
    if a.ndim > 1:
        a = a.mean(1)
    return resample_poly(a, SR, sr).astype(np.float32) if sr != SR else a


def norm(x, peak=1.0):
    return x / (np.abs(x).max() + 1e-9) * peak


# ---------------------------------------------------------------- drums
def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 30)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    s[:200] += rng.standard_normal(200) * 0.3 * np.linspace(1, 0, 200)
    return s


def clap():
    n = int(0.25 * SR); s = np.zeros(n)
    for o in (0, 0.012, 0.024):
        k = int(o * SR)
        s[k:] += rng.standard_normal(n - k) * env(n - k, 0.001, 0.05 if o < 0.02 else 0.12)
    return filt(filt(s, "highpass", 900), "lowpass", 6000) * 0.6


def hat(d=0.035):
    n = int(0.12 * SR)
    return filt(rng.standard_normal(n), "highpass", 7000) * env(n, 0.001, d)


# ---------------------------------------------------------------- sfx
def whoosh(d=0.45):
    n = int(d * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); out = np.zeros(n)
    for k in range(12):
        a, b = k * n // 12, (k + 1) * n // 12
        fc = 400 * (12 ** (k / 12))
        out[a:b] = filt(x, "bandpass", [fc * 0.7, fc * 1.4])[a:b]
    return out * np.sin(np.pi * t / d) ** 2


def riser(d=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n); out = np.zeros(n)
    for k in range(16):
        a, b = k * n // 16, (k + 1) * n // 16
        fc = 300 * (25 ** (k / 16))
        out[a:b] = filt(x, "bandpass", [fc * 0.6, fc * 1.6])[a:b]
    tone = np.sin(2 * np.pi * np.cumsum(200 + 1800 * (t / d) ** 2) / SR) * 0.25
    return (out + tone) * (t / d) ** 2.5


def impact():
    n = int(0.9 * SR); t = np.arange(n) / SR
    f = 30 + 70 * np.exp(-t * 12)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4)
    crack = filt(rng.standard_normal(n), "highpass", 1500) * env(n, 0.001, 0.05)
    return boom + crack * 0.5


def boom808():
    """Deep sliding bass hit for punch-ins."""
    n = int(1.2 * SR); t = np.arange(n) / SR
    f = 38 + 60 * np.exp(-t * 6)
    s = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 2.6)
    return s


def pop():
    n = int(0.08 * SR); t = np.arange(n) / SR
    f = 300 + 900 * np.exp(-t * 60)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.03)


def click():
    n = int(0.05 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2200 * t) * env(n, 0.0005, 0.008)
            + filt(rng.standard_normal(n), "highpass", 3000) * env(n, 0.0005, 0.004) * 0.5)


def key():
    """Keyboard clack (slightly randomised each call)."""
    n = int(0.06 * SR); t = np.arange(n) / SR
    body = filt(rng.standard_normal(n), "bandpass", [1500 + rng.random() * 800, 5000]) * env(n, 0.0005, 0.012)
    thock = np.sin(2 * np.pi * (180 + rng.random() * 60) * t) * env(n, 0.001, 0.02) * 0.6
    return body + thock


def ding():
    out = np.zeros(int(1.0 * SR))
    for m, o in ((88, 0), (95, 0.09)):
        n = int(0.9 * SR); t = np.arange(n) / SR
        s = (np.sin(2 * np.pi * note(m) * t) + 0.25 * np.sin(2 * np.pi * note(m) * 2.01 * t)) * env(n, 0.002, 0.28)
        k = int(o * SR); out[k:k + n] += s[:len(out) - k]
    return out


def error_buzz():
    n = int(0.35 * SR); t = np.arange(n) / SR
    s = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116.5 * t)) * 0.5
    return filt(s, "lowpass", 1800) * env(n, 0.005, 0.15)


def tick():
    n = int(0.03 * SR)
    return filt(rng.standard_normal(n), "highpass", 4000) * env(n, 0.0005, 0.006)


# ---------------------------------------------------------------- music
def beat(length, start, bpm=None, prog=None, sidechain=None, full=True):
    """House groove from `start` to `length` seconds. Returns (music, drums)."""
    mu = TOKENS["music"]
    bpm = bpm or mu["bpm"]
    prog = prog or [(c["root"], c["chord"]) for c in mu["progression"]]
    sidechain = mu["sidechain-depth"] if sidechain is None else sidechain
    N = int(length * SR); b = 60 / bpm
    music, drums, pump = np.zeros(N), np.zeros(N), np.ones(N)
    K, C = kick(), clap()
    for i in range(int((length - start) / b) + 1):
        t = start + i * b
        bar, pos = divmod(i, 4)
        root, chord = prog[bar % len(prog)]
        add(drums, K, t, 0.9)
        j0 = int(t * SR); n = int(0.3 * SR)
        seg = 1 - sidechain * np.exp(-np.arange(n) / SR / 0.08)
        j = min(n, N - j0)
        if j > 0:
            pump[j0:j0 + j] = np.minimum(pump[j0:j0 + j], seg[:j])
        if pos in (1, 3):
            add(drums, C, t, 0.55)
        add(drums, hat(0.03), t + b / 2, 0.35)
        if full:
            add(drums, hat(0.015), t + b / 4, 0.12)
            add(drums, hat(0.015), t + 3 * b / 4, 0.12)
        for o in (0, 0.5):
            n = int(b / 2 * SR); tt = np.arange(n) / SR; f = note(root - 24)
            s = (np.sin(2 * np.pi * f * tt) + 0.35 * saw(f, n, (0,))) * env(n, 0.005, 0.18)
            add(music, filt(s, "lowpass", 400), t + o * b, 0.5)
        if pos == 0:
            for o, ln in ((0, 0.4), (1.5, 0.4), (3, 0.35)):
                n = int(ln * SR)
                s = filt(sum(saw(note(m), n) for m in chord) / 3, "lowpass", 2600) * env(n, 0.004, 0.22)
                add(music, s, t + o * b, 0.32)
        arp = list(chord) + [chord[0] + 12]
        for e in range(2):
            m = arp[(pos * 2 + e) % 4] + 12
            n = int(0.3 * SR); tt = np.arange(n) / SR
            s = (np.sin(2 * np.pi * note(m) * tt) + 0.3 * np.sin(4 * np.pi * note(m) * tt)) * env(n, 0.002, 0.09)
            add(music, s, t + e * b / 2, 0.16)
    return music * pump, drums


def drone(length, notes=(45, 52), gain=0.18):
    n = int(length * SR); t = np.arange(n) / SR
    s = sum(saw(note(m), n) for m in notes) / len(notes)
    return filt(s, "lowpass", 500) * np.minimum(1, t / 0.3) * gain


# ---------------------------------------------------------------- mix
def duck(voice, depth=None):
    depth = TOKENS["mix"]["duck-depth"] if depth is None else depth
    w = int(0.12 * SR)
    e = np.convolve(np.abs(voice), np.ones(w) / w, mode="same")
    e = np.convolve((e > 0.02).astype(float), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
    return 1 - depth * np.clip(e, 0, 1)


def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    sf.write(path, x.astype(np.float32), SR)
