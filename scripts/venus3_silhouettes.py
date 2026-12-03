"""Renders the person silhouettes of the Venus3 aftermovie.

    python3 scripts/venus3_silhouettes.py

For each entry of src/Venus3/silhouettes.json, cuts the people out of the
frame at `t` seconds of `src` (a file under public/) with rembg's
u2net_human_seg model, and writes public/venus3/sil/<frame>.png: the
silhouette filled cream or white, transparent elsewhere, to lay over that
frame of the video.
"""

import json
import subprocess
from io import BytesIO
from pathlib import Path

from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUT = PUBLIC / "venus3" / "sil"
COLORS = {"cream": (246, 234, 210), "white": (250, 252, 255)}


def frame_at(src, t):
    png = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", str(t), "-i", str(PUBLIC / src),
         "-frames:v", "1", "-vf", "scale=1080:1920", "-f", "image2pipe",
         "-vcodec", "png", "-"],
        capture_output=True, check=True,
    ).stdout
    return Image.open(BytesIO(png)).convert("RGB")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    session = new_session("u2net_human_seg")
    for entry in json.loads((ROOT / "src" / "Venus3" / "silhouettes.json").read_text()):
        mask = remove(frame_at(entry["src"], entry["t"]), session=session, only_mask=True)
        fill = Image.new("RGBA", mask.size, COLORS[entry["color"]] + (255,))
        fill.putalpha(mask)
        fill.save(OUT / f"{entry['frame']}.png", optimize=True)
        print(entry["frame"], entry["src"], entry["t"])
