"""Renders the speed-ramped shots of the Venus3 aftermovie.

    python3 scripts/venus3_ramps.py [NAME ...]

Plays each clip of public/venus3/clips (24 fps, split from the
venus.aftermovie release file) with the speed going linearly from r0 to r1,
blending in-between frames; see venus2_ramps.render.
Writes public/venus3/ramps/<name>.mp4.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from venus2_ramps import render  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent / "public" / "venus3"
OUT = ROOT / "ramps"

# name: (clip, at in seconds, frames, r0, r1). Keep in sync with
# src/Venus3/timeline.ts.
RAMPS = {
    "x-pause": ("X", 0.4, 40, 0.45, 0.3),
    "y-rush": ("Y", 0.0, 16, 0.6, 2.0),
    "f-drop": ("F", 1.0, 28, 0.4, 1.6),
    "a-ramp": ("A", 6.0, 28, 1.6, 0.5),
    "q-ramp": ("Q", 0.8, 28, 1.4, 0.6),
    "f-slow": ("F", 5.4, 28, 0.5, 0.5),
}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    only = sys.argv[1:]
    for name, (clip, *spec) in RAMPS.items():
        if not only or name in only:
            render(name, ROOT / "clips" / f"{clip}.mp4", *spec, src_fps=24, out=OUT)
