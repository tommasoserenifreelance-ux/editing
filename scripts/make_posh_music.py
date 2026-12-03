"""Royalty-free dark cinematic "previously on" bed for the Posh 28.11 recap.

125 BPM (one beat = 12 frames at 25 fps) so every cut in src/PoshRecap lands on
the grid. Cold open with a heartbeat, impacts on the title and the black card,
a riser into the drop, a four-on-the-floor section under the party montage, a
break under the last line, and a final boom with a long tail.

Usage: python3 scripts/make_posh_music.py public/posh/posh_music.wav
"""

import sys
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
FPS = 25
BEAT = 12 / FPS
OUT = sys.argv[1]
LENGTH = 675 / FPS
rng = np.random.default_rng(11)

n = int(SR * LENGTH)
t = np.arange(n) / SR
mixL = np.zeros(n)
mixR = np.zeros(n)

F = lambda frame: frame / FPS  # noqa: E731
TITLE = F(24)
CARD = F(72)
DROP = F(168)
BREAK = F(540)
END = F(588)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def bq(kind, f, order=2):
    return butter(order, f, kind, fs=SR, output="sos")


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= n:
        return
    sig = sig[: n - i]
    mixL[i : i + len(sig)] += sig * gain * (1 - max(pan, 0))
    mixR[i : i + len(sig)] += sig * gain * (1 + min(pan, 0))


def env(length, a=0.005, r=None):
    m = int(length * SR)
    e = np.ones(m)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    if r:
        nr = min(m, int(r * SR))
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def kick(gain=1.0):
    d = 0.45
    tt = np.arange(int(d * SR)) / SR
    f = 45 + 110 * np.exp(-tt * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-tt * 7)
    s += 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 180)
    return np.tanh(s * 1.6) * gain


def boom(d=4.0):
    tt = np.arange(int(d * SR)) / SR
    f = 30 + 70 * np.exp(-tt * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.1)
    nz = sosfilt(bq("lowpass", 900), rng.standard_normal(len(tt))) * np.exp(-tt * 3)
    return np.tanh((s + 0.6 * nz) * 1.4)


def heartbeat():
    return np.concatenate([kick(0.6)[: int(0.18 * SR)], np.zeros(int(0.07 * SR)), kick(0.45)])


def hat(open_=False):
    d = 0.18 if open_ else 0.05
    tt = np.arange(int(d * SR)) / SR
    s = sosfilt(bq("highpass", 7500), rng.standard_normal(len(tt)))
    return s * np.exp(-tt * (18 if open_ else 70))


def clap():
    d = 0.3
    tt = np.arange(int(d * SR)) / SR
    s = sosfilt(bq("bandpass", [900, 2500]), rng.standard_normal(len(tt)))
    e = np.exp(-tt * 22)
    for k in (0.01, 0.02):
        e += np.roll(np.exp(-tt * 60), int(k * SR)) * 0.6
    return s * e


def saw(freq, d, detune=0.0):
    tt = np.arange(int(d * SR)) / SR
    out = np.zeros(len(tt))
    for dt in (-detune, 0, detune):
        p = (tt * freq * (1 + dt)) % 1.0
        out += 2 * p - 1
    return out / 3


# --- reverb impulse ---
ir_t = np.arange(int(2.8 * SR)) / SR
IR = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 2.2)
IR = sosfilt(bq("lowpass", 5000), IR)
IR /= np.sqrt(np.sum(IR**2))

# chords: Am - F - Dm - E (minor, noir)
CHORDS = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]
BASS = [45, 41, 38, 40]
BAR = 4 * BEAT

# --- drone: whole piece, swelling ---
drone = np.sin(2 * np.pi * hz(33) * t) + 0.5 * np.sin(2 * np.pi * hz(40) * t)
drone += 0.25 * sosfilt(bq("lowpass", 300), saw(hz(45), LENGTH, 0.004)[:n])
swell = np.clip(t / DROP, 0, 1) ** 1.5 * 0.5 + 0.35
swell[t > END] *= np.exp(-(t[t > END] - END) * 0.9)
mixL += drone * swell * 0.18
mixR += drone * swell * 0.18

# --- cold open heartbeat ---
for b in range(0, 2):
    add(heartbeat(), b * BEAT * 2 * 0.5, 0.55)

# --- impacts ---
add(boom(), TITLE, 0.9)
add(boom(), CARD, 1.0)
add(boom(5), END, 1.1)

# --- heartbeat under the Florence intro (card -> drop) ---
b = CARD + BEAT
while b < DROP - BEAT:
    add(heartbeat(), b, 0.5)
    b += 2 * BEAT

# --- riser into the drop ---
rl = DROP - CARD
rt = np.arange(int(rl * SR)) / SR
rn = rng.standard_normal(len(rt))
riser = np.zeros(len(rt))
chunk = 2048
for i in range(0, len(rt), chunk):
    fc = 300 + 7000 * (i / len(rt)) ** 2
    riser[i : i + chunk] = sosfilt(bq("bandpass", [fc * 0.7, fc * 1.3]), rn[i : i + chunk])
riser *= (rt / rl) ** 2
add(riser, CARD, 0.35)
tone = np.sin(2 * np.pi * np.cumsum(hz(57) * (1 + (rt / rl) ** 2)) / SR) * (rt / rl) ** 3
add(tone, CARD, 0.12)

# --- main groove: DROP -> BREAK ---
beat_i = 0
b = DROP
while b < BREAK - 1e-6:
    add(kick(), b, 0.85)
    add(hat(), b + BEAT / 2, 0.22, pan=0.3)
    if beat_i % 2 == 1:
        add(clap(), b, 0.35, pan=-0.1)
    if beat_i % 4 == 3:
        add(hat(True), b + BEAT / 2, 0.15, pan=-0.3)
    beat_i += 1
    b += BEAT

# bass (8ths, octave pump) + pad, DROP -> END
bar_i = 0
b = DROP
while b < END - 1e-6:
    ci = bar_i % 4
    for k in range(8):
        st = b + k * BEAT / 2
        if st >= END:
            break
        note = BASS[ci] - 12 + (12 if k % 2 else 0)
        s = saw(hz(note), BEAT / 2, 0.003) * env(BEAT / 2, 0.003, 0.05)
        s = sosfilt(bq("lowpass", 420), s)
        add(np.tanh(s * 2), st, 0.24 if b < BREAK else 0.1)
    d = min(BAR, END - b)
    pad = sum(saw(hz(m), d, 0.006) for m in CHORDS[ci]) / 3
    pad = sosfilt(bq("lowpass", 1400 if b < BREAK else 800), pad) * env(d, 0.15, 0.2)
    add(pad, b, 0.16, pan=0.15 if bar_i % 2 else -0.15)
    bar_i += 1
    b += BAR

# break: heartbeat + reverse swell into the end boom
b = BREAK
while b < END - BEAT:
    add(heartbeat(), b, 0.5)
    b += 2 * BEAT
sl = END - BREAK
st_ = np.arange(int(sl * SR)) / SR
add(sosfilt(bq("lowpass", 2000), rng.standard_normal(len(st_))) * (st_ / sl) ** 3, BREAK, 0.25)

# final chord tail
tail_d = LENGTH - END
pad = sum(saw(hz(m), tail_d, 0.006) for m in [45, 57, 60, 64]) / 4
pad = sosfilt(bq("lowpass", 900), pad) * np.exp(-np.arange(len(pad)) / SR * 0.8)
add(pad, END, 0.22)

# --- reverb send + master ---
wetL = fftconvolve(mixL, IR)[:n]
wetR = fftconvolve(mixR, np.roll(IR, 300))[:n]
L = mixL + 0.28 * wetL
R = mixR + 0.28 * wetR
L = sosfilt(bq("highpass", 25), L)
R = sosfilt(bq("highpass", 25), R)
fade = np.ones(n)
nf = int(0.6 * SR)
fade[-nf:] = np.linspace(1, 0, nf)
st = np.stack([L, R], 1) * fade[:, None]
st = np.tanh(st / np.max(np.abs(st)) * 1.3) * 0.89
pcm = (st * 32767).astype(np.int16)
with wave.open(OUT, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", OUT, f"{LENGTH:.2f}s")
