"""Tame an over-exposed white object (the pen) without touching the rest of the shot.

Only bright, unsaturated pixels below a given height are darkened, with a feathered
mask, so skin, faces, the logo and the blue backdrop stay as they are.

Usage: python gai_tame_whites.py in.mp4 out.mp4 <last_frame_to_process> [min_y_fraction]
"""
import subprocess, sys
import cv2
import numpy as np

src, dst, last = sys.argv[1], sys.argv[2], int(sys.argv[3])
min_y = float(sys.argv[4]) if len(sys.argv) > 4 else 0.42
cap = cv2.VideoCapture(src)
w, h = int(cap.get(3)), int(cap.get(4))
enc = subprocess.Popen(
    ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", "24", "-i", "-",
     "-i", src, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "14", "-preset", "fast",
     "-pix_fmt", "yuv420p", "-c:a", "copy", dst],
    stdin=subprocess.PIPE,
)
y0 = int(h * min_y)
i = 0
while True:
    ok, f = cap.read()
    if not ok:
        break
    if i <= last:
        reg = f[y0:].astype(np.float32)
        mn, mx = reg.min(2), reg.max(2)
        # white-ish: bright and grey (skin is warm, so its channels spread apart)
        m = np.clip((mn - 150) / 40, 0, 1) * np.clip((45 - (mx - mn)) / 20, 0, 1)
        m = cv2.GaussianBlur(m, (0, 0), 3)[..., None]
        # highlight roll-off: values above 165 are compressed (255 -> ~226): still white, no glare
        rolled = np.where(reg > 165, 165 + (reg - 165) * 0.68, reg)
        f[y0:] = (reg * (1 - m) + rolled * m).clip(0, 255).astype(np.uint8)
    enc.stdin.write(f.tobytes())
    i += 1
enc.stdin.close()
enc.wait()
print("frames", i)
