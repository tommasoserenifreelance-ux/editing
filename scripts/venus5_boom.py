"""Makes the low "boom" under the impacts: a kick-like sine dropping from
110 Hz to 38 Hz with a short click on top, no music in it.

    python3 scripts/venus5_boom.py

Writes public/venus5/sfx/boom.wav (48 kHz, its peak on the first frame).
"""

from pathlib import Path

import numpy as np
from scipy.io import wavfile

SR = 48000
OUT = Path(__file__).resolve().parent.parent / "public" / "venus5" / "sfx" / "boom.wav"

if __name__ == "__main__":
    t = np.arange(int(0.9 * SR)) / SR
    freq = 38 + 72 * np.exp(-t / 0.06)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t / 0.28)
    noise = np.random.default_rng(5).standard_normal(len(t))
    click = np.convolve(noise, np.ones(12) / 12, "same") * np.exp(-t / 0.012) * 0.5
    sound = np.tanh(1.6 * (body + click))
    sound *= np.minimum(1, t / 0.002)
    sound /= np.abs(sound).max() / 10 ** (-3 / 20)
    wavfile.write(OUT, SR, np.stack([sound, sound], 1).astype(np.float32))
    print(OUT)
