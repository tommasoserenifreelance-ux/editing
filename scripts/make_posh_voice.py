"""Rebuild the Posh soundtrack from the reference audio: "Tuxedo Society" ->
"Posh", and the three dialogue lines replaced with new lines in the same
cloned voices (see scripts/posh_voice.md). Needs the demucs stems and the
chosen Chatterbox takes in the scratch dir passed as argv[1].

Usage: python3 scripts/make_posh_voice.py <scratch> <takes_dir> \
           take_n take_l1 take_l2 take_l3 [gain_n gain_l1 gain_l2 gain_l3]
The opener "Previously on Tuxedo Society" is replaced whole by "Last night at
Posh." in the narrator's voice. Each new line is EQ-matched to the original
line it replaces so it sits in the film mix.
"""
import sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

S = sys.argv[1]
D = sys.argv[2]
TAKES = sys.argv[3:7]
G = [float(x) for x in sys.argv[7:11]] if len(sys.argv) > 10 else [1.0] * 4
REVERB = float(sys.argv[11]) if len(sys.argv) > 11 else 0.0  # wet level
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


def eq_match(t, ref):
    """Shape the take's long-term spectrum toward the original line's."""
    from scipy.signal import stft, istft, welch

    f, pr = welch(ref, sr, nperseg=2048)
    _, pt = welch(t, sr, nperseg=2048)
    g = np.sqrt((pr + 1e-12) / (pt + 1e-12))
    k = np.ones(15) / 15
    g = np.convolve(g, k, mode="same")
    g = np.clip(g / np.median(g[(f > 300) & (f < 3000)]), 10 ** (-9 / 20), 10 ** (9 / 20))
    _, _, Z = stft(t, sr, nperseg=2048)
    _, y = istft(Z * g[:, None], sr, nperseg=2048)
    return y[: len(t)]


def line(path, place, ref_lo, ref_hi, gain=1.0, cut=None):
    if gain == 0 or path.endswith("/-.wav"):
        return place
    c0, c1 = cut or speech(path)
    t, tsr = sf.read(path)
    t = resample_poly(t, sr, tsr)[int(c0 * sr) : int(c1 * sr)]
    t = eq_match(t, voc[int(ref_lo * sr) : int(ref_hi * sr)].mean(1))
    t[: int(0.01 * sr)] *= np.linspace(0, 1, int(0.01 * sr))
    t[-int(0.05 * sr) :] *= np.linspace(1, 0, int(0.05 * sr))
    target = np.sqrt(np.mean(voc[int(ref_lo * sr) : int(ref_hi * sr)] ** 2))
    t *= target / np.sqrt(np.mean(t[np.abs(t) > 0.01 * np.abs(t).max()] ** 2)) * 0.95 * gain
    # a little room so the dry studio take sits in the trailer mix
    rng = np.random.default_rng(0)
    ir = rng.standard_normal(int(0.45 * sr)) * np.exp(-np.arange(int(0.45 * sr)) / (0.09 * sr))
    ir[: int(0.012 * sr)] = 0
    wet = np.pad(np.convolve(t, ir), (0, 1))
    t = np.pad(t, (0, len(ir))) + wet / np.sqrt(np.sum(ir**2)) * REVERB
    t = np.tanh(t / 0.5) * 0.5  # soft-limit peaks so the master gain stays put
    adds.append((int(place * sr), t))
    return place + len(t) / sr


window(0.84, 3.00)
e0 = line(f"{D}/{TAKES[0]}.wav", 0.90, 0.90, 2.56, G[0])
window(5.70, 7.70)
e1 = line(f"{D}/{TAKES[1]}.wav", 5.82, 5.84, 6.68, G[1])
window(10.55, 12.70)
e2 = line(f"{D}/{TAKES[2]}.wav", 10.64, 10.66, 12.26, G[2])
window(15.10, 16.60)
e3 = line(f"{D}/{TAKES[3]}.wav", 15.22, 15.24, 16.22, G[3])
print("line ends", round(e0, 2), round(e1, 2), round(e2, 2), round(e3, 2))
out = mix * w[:, None] + inst * (1 - w)[:, None]
for st, t in adds:
    out[st : st + len(t)] += t[:, None]
print("master gain", round(min(1, 0.98 / np.abs(out).max()), 3))
out *= min(1, 0.98 / np.abs(out).max())
sf.write("public/posh/ref_audio_posh.wav", out, sr)
L = int(600 / 25 * sr)
o = np.pad(out, ((0, L), (0, 0)))[:L].copy()
f0, f1 = int(523 / 25 * sr), int(561 / 25 * sr)
g = np.ones(L)
g[f0:f1] = np.cos(np.linspace(0, np.pi / 2, f1 - f0)) ** 2
g[f1:] = 0
sf.write("public/posh/posh_soundtrack.wav", o * g[:, None], sr)
