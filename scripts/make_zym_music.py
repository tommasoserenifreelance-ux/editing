"""Warm nu-disco / house bed for the ZymMilan event reel (style of the
client's reference: 103 BPM, four-on-the-floor kick, claps on 2 and 4,
offbeat hats, octave disco bass, warm minor chords).

Royalty-free: everything is synthesised here.
103 BPM, 4/4. One chord per bar: Bm9 | Gmaj7 | Em9 | A6 (repeat).
Bar 1 starts on the drop. 14 bars of groove, then one bar where the last
chord rings out (space for the logo). Bar 9 is a breakdown under the toast
with a riser; bars 10-12 are the livelier part (claps, 16th hats, 16th arp,
offbeat bass, a crash on the downbeat); bar 13 settles again.

Usage: python3 scripts/make_zym_music.py public/zym/chill.wav
"""

import sys
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
BPM = 103
BEAT = 60 / BPM
BAR = 4 * BEAT
GROOVE_BARS = 14
BREAKDOWN = (9,)  # no kick: under the toast, riser into the lively part
LIFT = (6, 7)  # 16th hats: the faster middle section
ENERGY = (10, 11, 12)  # after the toast: fuller, busier groove
TOTAL = (GROOVE_BARS + 1) * BAR + 2.5  # + reverb tail
OUT = sys.argv[1]
rng = np.random.default_rng(11)

n = int(TOTAL * SR)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


def add(buf, sig, t):
    i = int(t * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


# chord voicings (MIDI) and bass roots
CHORDS = [
    ([50, 54, 57, 59, 61], 35),  # Bm9:   D F# A B C#
    ([50, 54, 55, 59, 62], 31),  # Gmaj7: D F# G B D
    ([50, 54, 55, 59, 64], 40),  # Em9:   D F# G B E
    ([49, 52, 54, 57, 61], 33),  # A6:    C# E F# A C#
]

rhodes = np.zeros(n)
bass = np.zeros(n)
arp = np.zeros(n)
kick = np.zeros(n)
rim = np.zeros(n)
hats = np.zeros(n)
shaker = np.zeros(n)
clap = np.zeros(n)
fx = np.zeros(n)


def rhodes_note(f, dur, vel):
    L = int((dur + 1.2) * SR)
    t = np.arange(L) / SR
    # FM electric piano: soft bell attack, warm body, slow decay
    mod = np.sin(2 * np.pi * f * t) * (1.2 * np.exp(-t * 6) + 0.25)
    car = np.sin(2 * np.pi * f * t + mod)
    body = car + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
    env = np.minimum(1, t / 0.008) * np.exp(-t * 0.9)
    rel = np.clip((dur + 1.2 - t) / 1.2, 0, 1)
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.5 * t)
    return vel * body * env * rel * trem


def bass_note(f, dur, vel):
    L = int(dur * SR)
    t = np.arange(L) / SR
    s = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)
    env = np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.08)
    return vel * s * env


def pluck(f, vel):
    L = int(0.9 * SR)
    t = np.arange(L) / SR
    s = np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 18))
    return vel * s * np.exp(-t * 5.5)


def kick_hit(vel):
    L = int(0.45 * SR)
    t = np.arange(L) / SR
    f = 48 + 70 * np.exp(-t * 35)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return vel * np.sin(ph) * np.exp(-t * 7)


def rim_hit(vel):
    L = int(0.25 * SR)
    t = np.arange(L) / SR
    nz = bp(rng.standard_normal(L), 1200, 5000) * np.exp(-t * 28)
    tone = np.sin(2 * np.pi * 820 * t) * np.exp(-t * 45)
    return vel * (0.6 * nz + 0.5 * tone)


def hat(vel, open_=False):
    L = int((0.35 if open_ else 0.08) * SR)
    t = np.arange(L) / SR
    nz = hp(rng.standard_normal(L), 7000)
    return vel * nz * np.exp(-t * (9 if open_ else 60))


def shake(vel):
    L = int(0.07 * SR)
    t = np.arange(L) / SR
    nz = bp(rng.standard_normal(L), 4000, 11000)
    return vel * nz * np.sin(np.pi * t / t[-1]) ** 2


ARP_PATTERN = [0, 2, 4, 3, 1, 4, 2, 3]  # indices into the chord, 8ths


def clap_hit(vel):
    L = int(0.3 * SR)
    t = np.arange(L) / SR
    nz = bp(rng.standard_normal(L), 900, 6000)
    env = np.zeros(L)
    for d in (0, 0.009, 0.018):  # three quick slaps, then the tail
        env += np.exp(-np.clip(t - d, 0, None) * 140) * (t >= d)
    env += 0.5 * np.exp(-t * 16)
    return vel * nz * env


def riser(dur, vel):
    L = int(dur * SR)
    t = np.arange(L) / SR
    nz = rng.standard_normal(L)
    out = np.zeros(L)
    seg = int(0.05 * SR)
    for i in range(0, L, seg):  # sweep a band-pass upward
        c = 600 * (12 ** (i / L))
        out[i : i + seg] = bp(nz[max(0, i - 2000) : i + seg], c * 0.7, min(c * 1.4, 20000))[-len(out[i : i + seg]) :]
    return vel * out * (t / dur) ** 2.2


def crash(vel):
    L = int(2.2 * SR)
    t = np.arange(L) / SR
    return vel * hp(rng.standard_normal(L), 5000) * np.exp(-t * 2.2)

for bar in range(GROOVE_BARS + 1):
    t0 = bar * BAR
    notes, root = CHORDS[bar % 4]
    last = bar == GROOVE_BARS
    # Rhodes: chord on 1, soft re-strike on the "and" of 2
    for m in notes:
        add(rhodes, rhodes_note(hz(m), BAR * (1.8 if last else 0.95), 0.16), t0)
        if not last:
            add(rhodes, rhodes_note(hz(m), BEAT * 1.4, 0.07), t0 + 1.5 * BEAT)
    if last:
        add(bass, bass_note(hz(root), BAR * 1.5, 0.5), t0)
        continue
    # bass: root on 1, fifth/octave movement, sits under the kick
    add(bass, bass_note(hz(root), BEAT * 1.4, 0.55), t0)
    add(bass, bass_note(hz(root + 12), BEAT * 0.4, 0.3), t0 + 1.5 * BEAT)
    add(bass, bass_note(hz(root + 7), BEAT * 0.9, 0.4), t0 + 2.5 * BEAT)
    energy = bar in ENERGY
    # disco bass: octave on every offbeat (busier and louder in the lively part)
    if bar not in BREAKDOWN:
        for b in range(4):
            add(bass, bass_note(hz(root + 12), BEAT * 0.3, 0.36 if energy else 0.26), t0 + (b + 0.5) * BEAT)
            if energy:
                add(bass, bass_note(hz(root), BEAT * 0.2, 0.3), t0 + (b + 0.75) * BEAT)
    # arpeggio from bar 3 on, one octave up, quiet; 16ths in the lively part
    if bar >= 2 and energy:
        for k in range(16):
            idx = ARP_PATTERN[k % 8]
            add(arp, pluck(hz(notes[idx] + 12 + (12 if k % 4 == 2 else 0)), 0.07 if k % 2 else 0.09), t0 + k * BEAT / 4)
    elif bar >= 2:
        for k, idx in enumerate(ARP_PATTERN):
            add(arp, pluck(hz(notes[idx] + 12), 0.06 if k % 2 else 0.08), t0 + k * BEAT / 2)
    if bar in BREAKDOWN:
        add(fx, riser(BAR, 0.22), t0)
    if bar == ENERGY[0]:
        add(fx, crash(0.12), t0)
    # drums: bar 1 kick only on 1 and 3; full soft groove after;
    # a short breakdown (no kick) for the toast
    breakdown = bar in BREAKDOWN
    for b in range(4):
        tb = t0 + b * BEAT
        if not breakdown and (bar > 0 or b in (0, 2)):
            add(kick, kick_hit(0.9 if energy else 0.75), tb)
        if bar > 0 and b in (1, 3) and not breakdown:
            add(clap, clap_hit(0.22), tb)
        if bar > 0:
            add(hats, hat(0.05, open_=True), tb + BEAT / 2)
        if energy and b in (1, 3):
            add(clap, clap_hit(0.12), tb + BEAT * 0.02)  # layered: wider clap
        if bar in LIFT or energy:
            for s in range(4):
                add(hats, hat(0.035 if s % 2 else 0.05), tb + s * BEAT / 4)
        if bar > 1:
            for s in range(4):
                add(shaker, shake(0.035 if s % 2 else 0.02), tb + s * BEAT / 4)

# sidechain pump on pads/bass from the kick
duck = np.ones(n)
for bar in range(GROOVE_BARS):
    if bar in BREAKDOWN:
        continue
    for b in range(4):
        if bar == 0 and b in (1, 3):
            continue
        i = int((bar * BAR + b * BEAT) * SR)
        L = int(0.25 * SR)
        seg = 1 - 0.35 * np.exp(-np.arange(L) / SR * 14)
        j = min(n, i + L)
        duck[i:j] = np.minimum(duck[i:j], seg[: j - i])


def reverb(x, secs=2.4, wet=0.25, tone=6000):
    L = int(secs * SR)
    t = np.arange(L) / SR
    ir = rng.standard_normal(L) * np.exp(-t * 3 / secs)
    ir = lp(ir, tone)
    ir /= np.sqrt(np.sum(ir**2))
    return x + wet * fftconvolve(x, ir)[: len(x)]


rhodes = reverb(lp(rhodes, 5500), wet=0.35) * duck
arp = reverb(hp(arp, 400), wet=0.45)
bass = lp(bass, 320) * duck
rim = reverb(rim, secs=1.6, wet=0.3)
hats = reverb(hats, secs=1.2, wet=0.15)
clap = reverb(clap, secs=1.4, wet=0.3)
fx = reverb(fx, secs=2.0, wet=0.3)

mixL = 1.0 * rhodes + 0.9 * bass + kick + 0.9 * rim + 0.8 * shaker + 0.8 * clap + fx
mixR = mixL.copy()
# a little width: arp and hats slightly panned
mixL += 0.9 * arp + 0.7 * hats
mixR += 0.6 * arp + 1.0 * hats
mix = np.stack([mixL, mixR], axis=1)
mix = lp(mix.T, 15000).T
mix /= np.max(np.abs(mix)) / 0.89

with wave.open(OUT, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print(OUT, f"{TOTAL:.2f}s")
