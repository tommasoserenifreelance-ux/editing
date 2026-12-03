"""Builds the music track of the Venus3 aftermovie.

    python3 scripts/venus3_audio.py SONG.mp3

Writes public/venus3/music.m4a: "I Want Your Soul" (AVH rework) from
SONG_FROM, faded in over the bass build, so its drop at 2:00.05 lands on
frame DROP; low-passed into the end card and cut to LENGTH.

SONG_FROM, END_CARD and LENGTH must match src/Venus3/timeline.ts.
"""

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from nightlife_audio import SR, blend, decode, encode, lowpass  # noqa: E402

SONG_FROM = 112.05  # song time at frame 0; the drop at 120.05 s is frame 240
END_CARD = 798 / 30  # video time of the end card
LENGTH = 888 / 30  # video length
OUT = Path(__file__).resolve().parent.parent / "public" / "venus3"


def build_music(song_path):
    song = decode(song_path)
    song = song[int(SONG_FROM * SR) : int((SONG_FROM + LENGTH) * SR)]
    time = np.arange(len(song)) / SR

    # Fade in over the first two seconds, then a low-pass sweep into the end
    # card that stays closed to the end.
    steps = [song] + [lowpass(song, f) for f in (5000, 2200, 1000, 500, 320)]
    closing = np.clip((time - END_CARD) / 0.9, 0, 1)
    out = blend(steps, closing * (len(steps) - 1))
    out *= (np.clip(time / 2.0, 0, 1) ** 2)[:, None]

    fade = int(1.0 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    # The master runs hot: bring its peak to -3 dB, leaving room for effects.
    out *= 10 ** (-3 / 20) / np.abs(out).max()
    encode(out, OUT / "music.m4a", ["-c:a", "aac", "-b:a", "320k"])


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    build_music(sys.argv[1])
