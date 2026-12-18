"""Tracks the neon Venus sign in public/venus5/clips/crowd2.mp4, so the
chrome logo can land on it and stay on it as the camera moves.

    python3 scripts/venus5_track_sign.py

Writes src/Venus5/sign.json: for each source frame (24 fps) from FROM s for
LENGTH s, the sign's centre and width in the 1080x1920 picture.
"""

import json
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CLIP = ROOT / "public" / "venus5" / "clips" / "crowd2.mp4"
OUT = ROOT / "src" / "Venus5" / "sign.json"
FROM, LENGTH = 0.3, 3.2
BOX = (197, 846, 825, 960)  # the lettering on the first frame: x0, y0, x1, y1

if __name__ == "__main__":
    cap = cv2.VideoCapture(str(CLIP))
    fps = cap.get(cv2.CAP_PROP_FPS)
    cap.set(cv2.CAP_PROP_POS_FRAMES, round(FROM * fps))
    ok, frame = cap.read()
    prev = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    x0, y0, x1, y1 = BOX
    mask = np.zeros_like(prev)
    mask[y0 - 20 : y1 + 20, x0 - 20 : x1 + 20] = 255
    pts = cv2.goodFeaturesToTrack(prev, 80, 0.01, 5, mask=mask)
    corners = np.array([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], np.float32)
    track = []

    def record(c):
        cx, cy = c.mean(axis=0)
        width = np.linalg.norm(c[1] - c[0])
        track.append([round(float(cx), 1), round(float(cy), 1), round(float(width), 1)])

    record(corners)
    for _ in range(round(LENGTH * fps)):
        ok, frame = cap.read()
        if not ok:
            break
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        nxt, st, _ = cv2.calcOpticalFlowPyrLK(
            prev, gray, pts, None, winSize=(25, 25), maxLevel=3
        )
        good = st.ravel() == 1
        m, _ = cv2.estimateAffinePartial2D(pts[good], nxt[good])
        corners = cv2.transform(corners[None], m)[0]
        record(corners)
        pts, prev = nxt[good].reshape(-1, 1, 2), gray
        if len(pts) < 20:
            pts = cv2.goodFeaturesToTrack(prev, 80, 0.01, 5, mask=mask)
    OUT.write_text(json.dumps({"from": FROM, "fps": fps, "points": track}))
    print(len(track), track[0], track[-1])
