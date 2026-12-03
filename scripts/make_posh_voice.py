"""Rebuild the Posh soundtrack from the reference audio: "Tuxedo Society" ->
"Posh", and the three dialogue lines replaced with new lines in the same
cloned voices (see scripts/posh_voice.md). Needs the demucs stems and the
chosen Chatterbox takes in the scratch dir passed as argv[1].

Usage: python3 scripts/make_posh_voice.py <scratch> [gain_l1 gain_l2 gain_l3]
"""
import sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

S = sys.argv[1]
G = [float(x) for x in sys.argv[2:5]] if len(sys.argv) > 4 else [1.0, 1.0, 1.0]
TAKES = sys.argv[5:8] if len(sys.argv) > 7 else ["l1_3", "l2_0", "l3_1"]
mix, sr = sf.read("public/posh/ref_audio.wav")
inst, _ = sf.read(f"{S}/sep/htdemucs/ref_audio/no_vocals.wav")
voc, _ = sf.read(f"{S}/sep/htdemucs/ref_audio/vocals.wav")
n = len(mix)
fit = lambda x: np.pad(resample_poly(x, 160, 147, axis=0), ((0, n), (0, 0)))[:n]  # noqa: E731
inst, voc = fit(inst), fit(voc)
w = np.ones(n)
adds = []


def window(lo, hi, x=0.02, y=0.03):
    a, b, X, Y = int(lo * sr), int(hi * sr), int(x * sr), int(y * sr)
    w[a:b] = 0
    w[a - X : a] = np.minimum(w[a - X : a], np.linspace(1, 0, X))
    w[b : b + Y] = np.minimum(w[b : b + Y], np.linspace(0, 1, Y))


def speech(path):
    t, tsr = sf.read(path)
    h = int(tsr * 0.02)
    on = [j for j in range(0, len(t), h) if 20 * np.log10(np.sqrt(np.mean(t[j : j + h] ** 2)) + 1e-9) > -40]
    return max(on[0] / tsr - 0.03, 0), min((on[-1] + h) / tsr + 0.08, len(t) / tsr)


def line(path, place, ref_lo, ref_hi, gain=1.0, cut=None):
    c0, c1 = cut or speech(path)
    t, _ = sf.read(path)
    t = resample_poly(t, 2, 1)[int(c0 * 48000) : int(c1 * 48000)]
    t[: int(0.01 * sr)] *= np.linspace(0, 1, int(0.01 * sr))
    t[-int(0.05 * sr) :] *= np.linspace(1, 0, int(0.05 * sr))
    target = np.sqrt(np.mean(voc[int(ref_lo * sr) : int(ref_hi * sr)] ** 2))
    t *= target / np.sqrt(np.mean(t[np.abs(t) > 0.01 * np.abs(t).max()] ** 2)) * 0.95 * gain
    adds.append((int(place * sr), t))
    return place + len(t) / sr


window(1.72, 2.66, 0.015)
line(f"{S}/tts/take5.wav", 1.84, 1.80, 2.60, cut=(0.89, 1.42))
window(5.70, 7.70)
e1 = line(f"{S}/tts/{TAKES[0]}.wav", 5.82, 5.84, 6.68, G[0])
window(10.55, 12.70)
e2 = line(f"{S}/tts/{TAKES[1]}.wav", 10.64, 10.66, 12.26, G[1])
window(15.10, 16.60)
e3 = line(f"{S}/tts/{TAKES[2]}.wav", 15.22, 15.24, 16.22, G[2])
print("line ends", round(e1, 2), round(e2, 2), round(e3, 2))
out = mix * w[:, None] + inst * (1 - w)[:, None]
for st, t in adds:
    out[st : st + len(t)] += t[:, None]
out *= min(1, 0.98 / np.abs(out).max())
sf.write("public/posh/ref_audio_posh.wav", out, sr)
L = int(600 / 25 * sr)
o = np.pad(out, ((0, L), (0, 0)))[:L].copy()
f0, f1 = int(523 / 25 * sr), int(561 / 25 * sr)
g = np.ones(L)
g[f0:f1] = np.cos(np.linspace(0, np.pi / 2, f1 - f0)) ** 2
g[f1:] = 0
sf.write("public/posh/posh_soundtrack.wav", o * g[:, None], sr)
