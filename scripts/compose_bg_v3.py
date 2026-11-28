#!/usr/bin/env python3
"""Versione 3: sfondo del ritocco sulla foto originale con scontorno professionale.

- alpha morbida dal modello BiRefNet (nessun allargamento: niente anello di vecchio sfondo)
- decontaminazione colore dei bordi (pymatting estimate_foreground_ml): i capelli e le dita
  non si portano dietro l'alone bianco/magenta del flash
- sfondo = ritocco allineato (SIFT + omografia) alla risoluzione dell'originale
- dentro la persona: pixel originali identici

Uso:
    python3 scripts/compose_bg_v3.py --orig photo/input_flash --bg photo/input_chat -o photo/chat_hires_v3
"""
import argparse, glob, os, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from pymatting import estimate_foreground_ml
from rembg import remove

sys.path.insert(0, os.path.dirname(__file__))
from club_bg import make_session  # noqa: E402
from compose_bg import feats, homography  # noqa: E402


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--orig", required=True)
    p.add_argument("--bg", required=True)
    p.add_argument("-o", "--out", default="photo/chat_hires_v3")
    p.add_argument("--model", default="birefnet-general")
    p.add_argument("--only", nargs="*")
    args = p.parse_args()

    sift = cv2.SIFT_create(4000)
    exts = (".jpg", ".jpeg", ".png")
    origs = sorted(f for f in glob.glob(os.path.join(args.orig, "*")) if f.lower().endswith(exts))
    bgs = sorted(f for f in glob.glob(os.path.join(args.bg, "*")) if f.lower().endswith(exts))
    of = {o: feats(sift, o) for o in origs}
    session = make_session(args.model)
    out = Path(args.out); out.mkdir(parents=True, exist_ok=True)

    for b in bgs:
        fb = feats(sift, b)
        n, H, o = max(((*homography(fb, of[o]), o) for o in origs), key=lambda t: t[0])
        if H is None or (args.only and os.path.basename(o) not in args.only):
            continue
        orig = Image.open(o).convert("RGB")
        a = np.asarray(orig).astype(np.float64) / 255
        h, w = a.shape[:2]
        c = cv2.cvtColor(cv2.imread(b, cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB).astype(np.float32)
        c = cv2.warpPerspective(c, H, (w, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
        valid = cv2.warpPerspective(np.ones((h, w), np.float32), H, (w, h))
        c = (c / 255).astype(np.float64)
        c = valid[..., None] * c + (1 - valid[..., None]) * a

        alpha = np.asarray(remove(orig, session=session, only_mask=True)).astype(np.float64) / 255
        # rifinitura: elimina i grigi spuri lontano dal bordo
        alpha = np.clip((alpha - 0.03) / 0.94, 0, 1)
        fg = estimate_foreground_ml(a, alpha)
        a3 = alpha[..., None]
        res = a3 * fg + (1 - a3) * c
        # pixel pienamente soggetto = originale identico
        solid = (alpha > 0.98)[..., None]
        res = np.where(solid, a, res)
        dst = out / (Path(o).stem + "_sfondo_hires.jpg")
        Image.fromarray(np.clip(res * 255 + 0.5, 0, 255).astype(np.uint8)).save(dst, quality=96, subsampling=0)
        print(f"-> {dst}  (da {os.path.basename(b)}, {n} punti)", flush=True)


if __name__ == "__main__":
    main()
