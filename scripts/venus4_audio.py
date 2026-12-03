"""Builds the soundtrack of the Venus4 reel from the reference's own audio.

    python3 scripts/venus4_audio.py REFERENCE.mp4

Writes public/venus4/music.m4a: the reference's audio from START for LENGTH
seconds. From LOWPASS_AT, as the logo comes in, a 24 dB/octave low-pass sweeps
smoothly down from 16 kHz to 250 Hz, leaving only the muffled kick, which then
fades out.

START, LOWPASS_AT and LENGTH must match SKIP, LOGO and VENUS4_DURATION in
src/Venus4/timeline.ts (in seconds, at 30 fps).
"""

import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt, sosfilt_zi

sys.path.insert(0, str(Path(__file__).resolve().parent))
from nightlife_audio import SR, decode, encode  # noqa: E402

START = 150 / 30  # the reference's build-up is cut short: the drop comes sooner
LOWPASS_AT = 443 / 30  # the logo frame
LENGTH = 480 / 30
SWEEP = 1.6  # seconds from fully open to closed
OPEN, CLOSED = 16000.0, 250.0
OUT = Path(__file__).resolve().parent.parent / "public" / "venus4"


def swept_lowpass(x, start, block=128):
    """Low-passes x from sample `start` on, the cutoff gliding down
    exponentially (eased in and out) from OPEN to CLOSED over SWEEP s."""
    out = x.copy()
    zi = None
    for i in range(start, len(x), block):
        progress = min((i - start) / (SWEEP * SR), 1.0)
        eased = progress * progress * (3 - 2 * progress)
        cutoff = OPEN * (CLOSED / OPEN) ** eased
        sos = butter(4, cutoff, fs=SR, output="sos")
        if zi is None:
            zi = sosfilt_zi(sos)[:, :, None] * x[i]
        out[i : i + block], zi = sosfilt(sos, x[i : i + block], axis=0, zi=zi)
    return out


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    ref = decode(sys.argv[1])
    out = ref[int(START * SR) : int((START + LENGTH) * SR)].astype(np.float64)
    out = swept_lowpass(out, int(LOWPASS_AT * SR))
    # The kick loses some weight as the top goes: a gentle lift makes up for it.
    time = np.arange(len(out)) / SR
    out *= 1 + 0.25 * np.clip((time - LOWPASS_AT) / SWEEP, 0, 1)[:, None]
    fade = int(0.9 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    print(f"{len(out) / SR:.3f} s, peak {np.abs(out).max():.3f}")
    encode(out.astype(np.float32), OUT / "music.m4a", ["-c:a", "aac", "-b:a", "320k"])
