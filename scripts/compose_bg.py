#!/usr/bin/env python3
"""Mette lo sfondo di una versione a bassa risoluzione (es. ritocco AI) sulla foto originale.

Per ogni immagine "sfondo" trova da sola la foto originale corrispondente (SIFT),
la allinea (omografia), poi compone:
  - soggetto (persona, pelle, capelli, vestiti) = foto ORIGINALE a piena risoluzione, intatta
  - sfondo = versione ritoccata, allineata e portata alla risoluzione dell'originale

Uso:
    python3 scripts/compose_bg.py --orig photo/input_flash --bg photo/input_chat -o photo/chat_hires
"""
import argparse
import glob
import os
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from club_bg import make_session, subject_mask  # noqa: E402

W_FEAT = 1024


def feats(sift, path):
    im = cv2.imread(path, cv2.IMREAD_GRAYSCALE)
    s = W_FEAT / im.shape[1]
    im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    k, d = sift.detectAndCompute(im, None)
    return s, k, d


def homography(fa, fb):
    sa, ka, da = fa
    sb, kb, db = fb
    m = [a for a, b in cv2.BFMatcher().knnMatch(da, db, k=2) if a.distance < 0.7 * b.distance]
    if len(m) < 12:
        return 0, None
    pa = np.float32([ka[x.queryIdx].pt for x in m]) / sa
    pb = np.float32([kb[x.trainIdx].pt for x in m]) / sb
    H, inl = cv2.findHomography(pa, pb, cv2.RANSAC, 4.0 / sb)
    return int(inl.sum()), H


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--orig", required=True)
    p.add_argument("--bg", required=True)
    p.add_argument("-o", "--out", default="photo/chat_hires")
    p.add_argument("--model", default="birefnet-general")
    p.add_argument("--feather", type=float, default=2.0)
    args = p.parse_args()

    sift = cv2.SIFT_create(4000)
    origs = sorted(f for f in glob.glob(os.path.join(args.orig, "*")) if f.lower().endswith((".jpg", ".jpeg", ".png")))
    bgs = sorted(f for f in glob.glob(os.path.join(args.bg, "*")) if f.lower().endswith((".jpg", ".jpeg", ".png")))
    of = {o: feats(sift, o) for o in origs}
    session = make_session(args.model)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    for b in bgs:
        fb = feats(sift, b)
        best = max(((*homography(fb, of[o]), o) for o in origs), key=lambda t: t[0])
        n, H, o = best
        if H is None:
            print("!! nessuna corrispondenza per", b)
            continue
        orig = Image.open(o).convert("RGB")
        a = np.asarray(orig).astype(np.float32)
        h, w = a.shape[:2]
        bgim = cv2.cvtColor(cv2.imread(b, cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB).astype(np.float32)
        warped = cv2.warpPerspective(bgim, H, (w, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
        valid = cv2.warpPerspective(np.ones(bgim.shape[:2], np.float32), H, (w, h), flags=cv2.INTER_LINEAR)
        valid = cv2.GaussianBlur(valid, (0, 0), 3)[..., None]
        # leggera nitidezza sullo sfondo ingrandito
        blur = cv2.GaussianBlur(warped, (0, 0), 1.2)
        warped = np.clip(warped + 0.5 * (warped - blur), 0, 255)
        bg_final = valid * warped + (1 - valid) * a

        mk = subject_mask(orig, session, args.feather)[..., None]
        res = mk * a + (1 - mk) * bg_final
        dst = out / (Path(o).stem + "_sfondo_hires.jpg")
        Image.fromarray(np.clip(res + 0.5, 0, 255).astype(np.uint8)).save(dst, quality=95, subsampling=0)
        print(f"-> {dst}  (da {os.path.basename(b)}, {n} punti)", flush=True)


if __name__ == "__main__":
    main()
