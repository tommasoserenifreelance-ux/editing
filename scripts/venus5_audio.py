"""Builds the soundtrack of the Venus5 reel from Claptone, "The Big Easy".

    python3 scripts/venus5_audio.py SONG.mp3

Writes public/venus5/music.m4a: three beats of the intro from INTRO_FROM, then
straight on from one beat before the drop, skipping the breakdown, so the
drop lands two seconds in. From LOWPASS_AT, as the logo comes in, the swept
low-pass of the Venus4 reel closes over the music, which then fades out.

The beat grid (123 BPM) and LOWPASS_AT, LENGTH must match src/Venus5/timeline.ts.
"""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import venus4_audio  # noqa: E402
from nightlife_audio import SR, decode, encode  # noqa: E402

BEAT = 60 / 123.05
INTRO_FROM = 6.339  # an intro beat
INTRO_BEATS = 3
DROP = INTRO_FROM + 11 * BEAT  # 11.703 s, the drop's downbeat
LOWPASS_AT = 412 / 30
LENGTH = 440 / 30
SPLICE = int(0.012 * SR)  # crossfade at the jump
OUT = Path(__file__).resolve().parent.parent / "public" / "venus5"

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    song = decode(sys.argv[1]).astype(np.float64)
    a0 = int(INTRO_FROM * SR)
    a1 = a0 + int(INTRO_BEATS * BEAT * SR)
    b0 = int((DROP - BEAT) * SR)
    intro = song[a0 : a1 + SPLICE].copy()
    rest = song[b0 : b0 + int(LENGTH * SR)].copy()
    ramp = np.sqrt(np.linspace(0, 1, SPLICE))[:, None]
    rest[:SPLICE] = rest[:SPLICE] * ramp + intro[-SPLICE:] * ramp[::-1]
    out = np.concatenate([intro[:-SPLICE], rest])[: int(LENGTH * SR)]
    out[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
    venus4_audio.SWEEP = 1.0
    out = venus4_audio.swept_lowpass(out, int(LOWPASS_AT * SR))
    fade = int(0.5 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    print(f"{len(out) / SR:.3f} s, drop at {(a1 - a0) / SR + BEAT:.3f} s")
    encode(out.astype(np.float32), OUT / "music.m4a", ["-c:a", "aac", "-b:a", "320k"])
