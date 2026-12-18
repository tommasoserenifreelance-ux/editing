"""Cuts the girls out of the shots that come in with the cut-out strobe, as
in the reference: their silhouette flashes over the last shot before the cut.

    python3 scripts/venus5_mattes.py

For each (clip, at) below, writes public/venus5/cutouts/<clip>-<k>.png for
the output frames k = FRAMES..0 before the cut (30 fps): the frame at half
size with everything but the person see-through (rembg's human segmentation
model).
"""

import subprocess
from io import BytesIO
from pathlib import Path

from PIL import Image
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
CLIPS = ROOT / "public" / "venus5" / "clips"
OUT = ROOT / "public" / "venus5" / "cutouts"
FRAMES = 8
SHOTS = {"kiss": 0.3, "dance": 0.5, "purple": 2.0}
PATHS = {
    "dance": ROOT / "public" / "venus2" / "clips" / "dance.mp4",
    "kiss": ROOT / "public" / "nightlife" / "clips" / "t4.mp4",
}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    session = new_session("u2net_human_seg")
    for clip, at in SHOTS.items():
        src = PATHS.get(clip, CLIPS / f"{clip}.mp4")
        for k in range(-FRAMES, 1):
            t = max(0, at + k / 30)
            png = subprocess.run(
                ["ffmpeg", "-nostdin", "-loglevel", "error", "-ss", f"{t:.4f}", "-i", str(src),
                 "-frames:v", "1", "-vf", "scale=540:960", "-f", "image2pipe", "-vcodec", "png", "-"],
                capture_output=True, check=True,
            ).stdout
            image = Image.open(BytesIO(png)).convert("RGB")
            mask = remove(image, session=session, only_mask=True)
            image.putalpha(mask)
            image.save(OUT / f"{clip}-{-k}.png")
        print(clip)
