"""Renders the Venus logo as polished chrome for the Venus5 reel.

    python3 scripts/venus5_chrome.py

From public/nightlife/venus-logo.png (white on transparent) it writes, into
public/venus5:

  venus-chrome.png  the face: bevelled edges lit like chrome, a sky-to-ground
                    reflection band across the letters and hard highlights;
  venus-side.png    the same shape in dark steel, stacked behind the face in
                    the composition to give the letters their thickness.
"""

from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "nightlife" / "venus-logo.png"
OUT = ROOT / "public" / "venus5"
PAD = 24
BEVEL = 14.0  # px of rounded edge


def smoothstep(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def chrome_ramp(t):
    """A chrome reflection: dark ground, bright horizon, blue-grey sky."""
    stops = [
        (0.00, (40, 42, 50)),
        (0.30, (120, 124, 134)),
        (0.46, (250, 251, 255)),
        (0.52, (70, 72, 82)),
        (0.62, (150, 155, 168)),
        (0.80, (232, 236, 245)),
        (1.00, (255, 255, 255)),
    ]
    t = np.clip(t, 0, 1)
    out = np.zeros(t.shape + (3,))
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        m = (t >= a) & (t <= b)
        k = ((t - a) / (b - a))[m][:, None]
        out[m] = np.array(ca) * (1 - k) + np.array(cb) * k
    return out


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    src = np.array(Image.open(SRC).convert("RGBA")).astype(float) / 255
    alpha = np.pad(src[..., 3], PAD)
    h, w = alpha.shape

    # Height field: rises over BEVEL px from the outline, flat on top. Worked
    # out at four times the size so slanted edges come out smooth.
    big = Image.fromarray((alpha * 255).astype(np.uint8)).resize(
        (w * 4, h * 4), Image.BICUBIC
    )
    dist = distance_transform_edt(np.array(big) > 127) / 4
    dist = np.array(Image.fromarray(dist.astype(np.float32)).resize((w, h), Image.BOX))
    height = smoothstep(dist / BEVEL)
    height = gaussian_filter(height, 1.5)
    gy, gx = np.gradient(height * BEVEL)
    normal = np.dstack([-gx, -gy, np.ones_like(gx)])
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)

    # The reflection follows the height on the page, bent by the normal.
    ys = np.linspace(0, 1, h)[:, None] * np.ones((1, w))
    t = 1 - ys + normal[..., 1] * 0.55 + normal[..., 0] * 0.12
    color = chrome_ramp(t)

    # Lights: one from the upper left, a rim from the lower right.
    light = np.array([-0.5, -0.6, 0.62])
    light /= np.linalg.norm(light)
    rim = np.array([0.6, 0.55, 0.58])
    rim /= np.linalg.norm(rim)
    diffuse = np.clip((normal * light).sum(2), 0, 1)
    spec = np.clip((normal * light).sum(2), 0, 1) ** 40
    rimspec = np.clip((normal * rim).sum(2), 0, 1) ** 24
    color = color * (0.55 + 0.45 * diffuse[..., None])
    color += (spec * 255 * 0.9 + rimspec * 255 * 0.5)[..., None]
    color = np.clip(color, 0, 255)

    edge = gaussian_filter(alpha, 0.6)
    face = np.dstack([color, edge * 255]).astype(np.uint8)
    Image.fromarray(face).save(OUT / "venus-chrome.png")

    side = np.zeros((h, w, 4))
    side[..., :3] = np.array([58, 60, 70]) + 40 * (1 - ys[..., None])
    side[..., 3] = edge * 255
    Image.fromarray(side.astype(np.uint8)).save(OUT / "venus-side.png")
    print(w, h)
