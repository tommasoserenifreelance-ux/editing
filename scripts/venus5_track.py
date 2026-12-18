"""Tracks the cup in the hands of the girl in public/venus5/clips/drink.mp4,
so the chrome logo can ride on it as if she were holding it.

    python3 scripts/venus5_track.py

Writes src/Venus5/track.json: for each source frame (24 fps) from FROM s for
LENGTH s, the cup's centre in the 1080x1920 picture.
"""

import json
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CLIP = ROOT / "public" / "venus5" / "clips" / "drink.mp4"
OUT = ROOT / "src" / "Venus5" / "track.json"
FROM, LENGTH = 2.3, 1.3
START = (840, 1000)  # the cup on the first frame

if __name__ == "__main__":
    cap = cv2.VideoCapture(str(CLIP))
    fps = cap.get(cv2.CAP_PROP_FPS)
    cap.set(cv2.CAP_PROP_POS_FRAMES, round(FROM * fps))
    ok, frame = cap.read()
    prev = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    mask = np.zeros_like(prev)
    cv2.circle(mask, START, 90, 255, -1)
    pts = cv2.goodFeaturesToTrack(prev, 40, 0.01, 6, mask=mask)
    centre = np.array(START, float)
    track = [centre.tolist()]
    for _ in range(round(LENGTH * fps)):
        ok, frame = cap.read()
        if not ok:
            break
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        nxt, st, _ = cv2.calcOpticalFlowPyrLK(
            prev, gray, pts, None, winSize=(31, 31), maxLevel=3
        )
        good = st.ravel() == 1
        move = np.median(nxt[good] - pts[good], axis=0).ravel()
        centre += move
        track.append([round(float(c), 1) for c in centre])
        pts, prev = nxt[good].reshape(-1, 1, 2), gray
    OUT.write_text(json.dumps({"from": FROM, "fps": fps, "points": track}))
    print(len(track), track[0], track[-1])
