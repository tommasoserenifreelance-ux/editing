"""Builds the soundtrack of the Venus5 reel from Claptone, "The Big Easy".

    python3 scripts/venus5_audio.py SONG.mp3

Writes public/venus5/music.m4a: the song played straight through from four
beats before its drop, the end of the breakdown, so the drop lands two
seconds in. From LOWPASS_AT, as the last shot fades to black, the swept
low-pass of the Venus4 reel closes over the music, under "See you Friday"
and the logo, and then it fades out.

The beat grid (123 BPM) and LOWPASS_AT, LENGTH must match src/Venus5/timeline.ts.
"""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import venus4_audio  # noqa: E402
from nightlife_audio import SR, decode, encode  # noqa: E402

BEAT = 60 / 123.05
DROP = 6.339 + 11 * BEAT  # 11.703 s, the drop's downbeat on the beat grid
START = DROP - 4 * BEAT
LOWPASS_AT = 427 / 30
LENGTH = 571 / 30
OUT = Path(__file__).resolve().parent.parent / "public" / "venus5"

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    song = decode(sys.argv[1]).astype(np.float64)
    out = song[int(START * SR) : int((START + LENGTH) * SR)].copy()
    out[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
    venus4_audio.SWEEP = 1.0
    out = venus4_audio.swept_lowpass(out, int(LOWPASS_AT * SR))
    fade = int(1.0 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    print(f"{len(out) / SR:.3f} s, drop at {DROP - START:.3f} s")
    encode(out.astype(np.float32), OUT / "music.m4a", ["-c:a", "aac", "-b:a", "320k"])
