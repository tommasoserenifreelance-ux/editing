"""Fits the chrome Venus logo onto the neon Venus sign in
public/venus5/clips/crowd2.mp4, frame by frame, so it can land exactly on the
lettering and stay on it as the camera moves.

    python3 scripts/venus5_fit_sign.py [preview.png]

The white neon tubes trace the outline of the same lettering, so the
outline of the logo's alpha is registered onto them (ECC, affine). Each frame starts from the last fit moved by the camera's motion
(optical flow on the sign); where a frame is too blurred to fit, that
prediction is kept.

Writes src/Venus5/sign.json: for each source frame (24 fps) from FROM s for
LENGTH s, the affine matrix [a, b, c, d, tx, ty] (CSS matrix() order) taking
a point of the logo image (1716x453 pixels) to the 1080x1920 picture.
"""

import json
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CLIP = ROOT / "public" / "venus5" / "clips" / "crowd2.mp4"
LOGO = ROOT / "public" / "venus5" / "venus-chrome.png"
OUT = ROOT / "src" / "Venus5" / "sign.json"
FROM, LENGTH = 0.1, 3.0
ROI = (120, 790, 1010, 1060)  # where the sign stays: x0, y0, x1, y1
K = 0.5  # fit at half size


def letters(frame):
    """The white neon tubes, as a 0..1 image at size K."""
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    white = ((hsv[..., 2] > 190) & (hsv[..., 1] < 110)).astype(np.uint8) * 255
    roi = np.zeros_like(white)
    x0, y0, x1, y1 = ROI
    roi[y0:y1, x0:x1] = 255
    white &= roi
    return cv2.resize(white, None, fx=K, fy=K, interpolation=cv2.INTER_AREA).astype(np.float32) / 255


def refine(logo, target, m):
    """ECC: improves m (logo pixels -> frame pixels at size K)."""
    h, w = target.shape
    crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 100, 1e-5)
    for blur in (5, 2):
        t = cv2.GaussianBlur(target, (0, 0), blur)
        moved = cv2.warpAffine(logo, m, (w, h))
        i = cv2.GaussianBlur(moved, (0, 0), blur)
        # ECC finds the warp e with target(e(x)) = moved(x): where each point
        # of the moved logo really is on the sign.
        e = np.eye(2, 3, dtype=np.float32)
        cc, e = cv2.findTransformECC(i, t, e, cv2.MOTION_AFFINE, crit, None, 1)
        e3 = np.vstack([e, [0, 0, 1]])
        m3 = np.vstack([m, [0, 0, 1]])
        m = (e3 @ m3)[:2].astype(np.float32)
    return m, cc


if __name__ == "__main__":
    alpha = cv2.imread(str(LOGO), cv2.IMREAD_UNCHANGED)[..., 3]
    # The logo's outline, as thick as a tube would be on it.
    logo = cv2.morphologyEx(alpha, cv2.MORPH_GRADIENT, np.ones((15, 15), np.uint8))
    logo = logo.astype(np.float32) / 255
    ys, xs = np.nonzero(alpha > 128)
    cap = cv2.VideoCapture(str(CLIP))
    fps = cap.get(cv2.CAP_PROP_FPS)
    cap.set(cv2.CAP_PROP_POS_FRAMES, round(FROM * fps))
    m = None
    prev = None
    track, views = [], []
    for n in range(round(LENGTH * fps) + 1):
        ok, frame = cap.read()
        if not ok:
            break
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        target = letters(frame)
        if m is None:
            # Search sizes and places for the best match to start from.
            t = cv2.GaussianBlur(target, (0, 0), 3)
            best = (-1, None)
            for scale in np.arange(0.15, 0.24, 0.0025):
                small = cv2.resize(logo, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
                small = cv2.GaussianBlur(small, (0, 0), 3)
                r = cv2.matchTemplate(t, small, cv2.TM_CCORR_NORMED)
                _, v, _, (x, y) = cv2.minMaxLoc(r)
                if v > best[0]:
                    best = (v, np.array([[scale, 0, x], [0, scale, y]], np.float32))
            print("start", best[0], best[1].tolist())
            m = best[1]
        else:
            # The camera's motion on the sign, from the last frame.
            x0, y0, x1, y1 = ROI
            mask = np.zeros_like(gray)
            mask[y0:y1, x0:x1] = 255
            pts = cv2.goodFeaturesToTrack(prev, 150, 0.01, 6, mask=mask)
            nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev, gray, pts, None, winSize=(25, 25), maxLevel=3)
            good = st.ravel() == 1
            a, _ = cv2.estimateAffinePartial2D(pts[good], nxt[good])
            a3 = np.vstack([a, [0, 0, 1]])
            full = m.astype(np.float64) / K
            full = (a3 @ np.vstack([full, [0, 0, 1]]))[:2]
            m = (full * K).astype(np.float32)
        before = m.copy()
        try:
            m2, cc = refine(logo, target, m)
            # Keep the fit only if it agrees well and did not jump.
            # How far the middle of the lettering moved, in full pixels.
            centre = np.array([858, 226, 1])
            jump = np.abs((m2 - before) @ centre).max() / K
            if cc > 0.6 and jump < 25:
                m = m2
            else:
                print(f"frame {n}: kept prediction (cc {cc:.2f}, jump {jump:.0f})")
        except cv2.error as e:
            print(f"frame {n}: no fit", str(e)[-80:])
        full = m.astype(np.float64) / K
        track.append([round(float(v), 5) for v in (full[0, 0], full[1, 0], full[0, 1], full[1, 1], full[0, 2], full[1, 2])])
        if n % 10 == 0:
            over = cv2.warpAffine(alpha, full, (1080, 1920))
            edge = cv2.morphologyEx(over, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
            view = frame.copy()
            view[edge > 100] = (0, 255, 255)
            views.append(view[760:1060, 120:960])
        prev = gray
    OUT.write_text(json.dumps({"from": FROM, "fps": fps, "matrices": track}))
    if len(sys.argv) > 1:
        cv2.imwrite(sys.argv[1], np.vstack(views))
    print(len(track), track[0], track[-1])
