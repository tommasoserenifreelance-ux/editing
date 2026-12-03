"""Builds the soundtrack of the Venus4 reel from the reference's own audio.

    python3 scripts/venus4_audio.py REFERENCE.mp4

Writes public/venus4/music.m4a: the reference's audio up to LENGTH, low-passed
from LOWPASS_AT, as the logo comes in, and faded out at the end.

LOWPASS_AT and LENGTH must match LOGO and VENUS4_DURATION in
src/Venus4/timeline.ts.
"""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from nightlife_audio import SR, blend, decode, encode, lowpass  # noqa: E402

LOWPASS_AT = 593 / 30  # the logo frame
LENGTH = 630 / 30
OUT = Path(__file__).resolve().parent.parent / "public" / "venus4"

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    ref = decode(sys.argv[1])[: int(LENGTH * SR)]
    time = np.arange(len(ref)) / SR
    steps = [ref] + [lowpass(ref, f) for f in (5000, 2200, 1000, 500, 320)]
    closing = np.clip((time - LOWPASS_AT) / 0.7, 0, 1)
    out = blend(steps, closing * (len(steps) - 1))
    fade = int(0.8 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    print(f"{len(out) / SR:.3f} s")
    encode(out, OUT / "music.m4a", ["-c:a", "aac", "-b:a", "320k"])
