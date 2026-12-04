"""Generates one WAV per line of voiceover.json with Kokoro TTS (Apache-2.0).

Setup (models come from huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX):
  pip install kokoro-onnx soundfile numpy scipy
  download onnx/model.onnx and voices/af_heart.bin into MODELS_DIR

  python make_voiceover.py MODELS_DIR OUT_DIR [voice=af_heart] [speed=1.15]
"""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

models, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "af_heart"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.15
npz = os.path.join(models, "voices.npz")
np.savez(npz, **{voice: np.fromfile(os.path.join(models, voice + ".bin"), dtype=np.float32).reshape(-1, 1, 256)})
k = Kokoro(os.path.join(models, "model.onnx"), npz)
os.makedirs(out, exist_ok=True)
lines = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "voiceover.json")))
for i, text in enumerate(lines):
    a, sr = k.create(text, voice=voice, speed=speed)
    sf.write(os.path.join(out, f"{i}.wav"), a, sr)
    print(i, round(len(a) / sr, 2), text)
