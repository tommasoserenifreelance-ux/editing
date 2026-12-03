"""Builds the soundtrack of the Venus4 reel from the reference's own audio.

    python3 scripts/venus4_audio.py REFERENCE.mp4

Writes public/venus4/music.m4a: the reference's audio from the start to CUT
(on a beat), crossfaded over one tenth of a second into its ending from TAIL
(also on a beat) to the end. With one clip per shot, the footage covers the
reference only up to CUT; the ending carries the logo.

CUT and the tail's length must match src/Venus4/timeline.ts.
"""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from nightlife_audio import SR, decode, encode  # noqa: E402

CUT = 10.82  # last beat the footage reaches
TAIL = 28.96  # beat the ending starts from
XFADE = 0.1
OUT = Path(__file__).resolve().parent.parent / "public" / "venus4"

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    ref = decode(sys.argv[1])
    head = ref[: int((CUT + XFADE) * SR)].copy()
    tail = ref[int(TAIL * SR) :].copy()
    n = int(XFADE * SR)
    ramp = np.linspace(0, 1, n)[:, None]
    head[-n:] = head[-n:] * (1 - ramp) + tail[:n] * ramp
    track = np.concatenate([head, tail[n:]])
    print(f"{len(track) / SR:.3f} s")
    encode(track, OUT / "music.m4a", ["-c:a", "aac", "-b:a", "320k"])
