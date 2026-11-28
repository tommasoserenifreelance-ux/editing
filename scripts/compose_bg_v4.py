#!/usr/bin/env python3
"""Versione 4 = v3 + correzione del bagliore del flash su capelli e mani.

Oltre a sfondo (ritocco) + persona originale con scontorno morbido (v3):
- allinea il ritocco al pixel sull'originale (omografia + flusso ottico DIS)
- trova le zone della PERSONA bruciate dal flash: più chiare dell'originale ritoccato
  e vicine al punto in cui il flash colpisce la parete
- lì prende luce/colore dal ritocco (basse frequenze) e tiene il dettaglio dell'originale;
  dove l'originale è completamente bruciato usa direttamente il ritocco
- il resto della persona (viso compreso, se non colpito) resta identico all'originale

Uso:
    python3 scripts/compose_bg_v4.py --orig photo/input_flash --bg photo/input_chat -o photo/chat_hires_v4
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


def gb(x, s):
    return cv2.GaussianBlur(x, (0, 0), s)


def gb3(x, s):
    return np.dstack([gb(x[..., i], s) for i in range(x.shape[2])])


def flow_align(ref, mov):
    to8 = lambda x: cv2.cvtColor(np.clip(x * 255, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)
    cl = cv2.createCLAHE(2.0, (8, 8))
    g1, g2 = cl.apply(to8(ref)), cl.apply(to8(mov))
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    f = dis.calc(g1, g2, None)
    f = np.dstack([gb(f[..., 0], 3), gb(f[..., 1], 3)])
    h, w = g1.shape
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    return cv2.remap(mov.astype(np.float32), gx + f[..., 0], gy + f[..., 1], cv2.INTER_CUBIC,
                     borderMode=cv2.BORDER_REPLICATE).astype(np.float64)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--orig", required=True)
    p.add_argument("--bg", required=True)
    p.add_argument("-o", "--out", default="photo/chat_hires_v4")
    p.add_argument("--model", default="birefnet-general")
    p.add_argument("--only", nargs="*")
    p.add_argument("--debug", action="store_true")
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
        c = cv2.cvtColor(cv2.imread(b, cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
        c = cv2.warpPerspective(c, H, (w, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
        valid = cv2.warpPerspective(np.ones((h, w), np.float32), H, (w, h))[..., None]
        c = c.astype(np.float64)
        c = valid * c + (1 - valid) * a
        cf = flow_align(a, c)  # ritocco allineato al pixel (per la persona)

        alpha = np.asarray(remove(orig, session=session, only_mask=True)).astype(np.float64) / 255
        alpha = np.clip((alpha - 0.03) / 0.94, 0, 1)

        # --- dove batte il flash: zona di sfondo/persona molto chiara e desaturata nell'originale
        lum_o = a.max(axis=2)
        sat_o = lum_o - a.min(axis=2)
        hot = ((lum_o > 0.85) & (sat_o < 0.45)).astype(np.float32)
        hot = cv2.morphologyEx(hot, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        prox = gb(hot, max(h, w) * 0.05)
        prox = np.clip(prox / max(prox.max(), 1e-6) * 3.0, 0, 1)

        # --- persona più chiara del ritocco = bagliore del flash
        lo, lc = gb3(a, 4), gb3(cf, 4)
        excess = lo.max(axis=2) - lc.max(axis=2)
        glow = np.clip((excess - 0.05) / 0.20, 0, 1)
        whiten = np.clip(((lo.min(axis=2) - lc.min(axis=2)) - 0.05) / 0.25, 0, 1)  # sbiancamento
        wg = np.maximum(glow, whiten) * prox
        wg = gb(wg.astype(np.float32), 6).astype(np.float64)

        # correzione: luce del ritocco + dettaglio originale; bruciato -> ritocco intero
        lo8, lc8 = gb3(a, 8), gb3(cf, 8)
        mixed = np.clip(a + (lc8 - lo8), 0, 1)
        burnt = gb(np.clip((gb(lum_o.astype(np.float32), 2) - 0.93) / 0.06, 0, 1), 4)[..., None]
        fixed = burnt * cf + (1 - burnt) * mixed
        subj = wg[..., None] * fixed + (1 - wg[..., None]) * a

        # --- composizione con scontorno morbido e bordi decontaminati
        fg = estimate_foreground_ml(subj, alpha)
        a3 = alpha[..., None]
        res = a3 * fg + (1 - a3) * c
        res = np.where((alpha > 0.98)[..., None], subj, res)
        dst = out / (Path(o).stem + "_sfondo_hires.jpg")
        Image.fromarray(np.clip(res * 255 + 0.5, 0, 255).astype(np.uint8)).save(dst, quality=96, subsampling=0)
        if args.debug:
            Image.fromarray((wg * 255).astype(np.uint8)).save(out / (Path(o).stem + "_glowmask.png"))
        print(f"-> {dst}  (da {os.path.basename(b)}, {n} punti)", flush=True)


if __name__ == "__main__":
    main()
