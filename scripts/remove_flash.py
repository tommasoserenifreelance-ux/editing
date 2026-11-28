#!/usr/bin/env python3
"""Toglie il riflesso del flash (macchia bianca) dalla parete magenta dietro al soggetto.

La persona viene scontornata e resta identica all'originale; solo lo sfondo viene corretto:
 1. il nucleo bruciato (bianco) viene ricostruito per inpainting;
 2. l'alone luminoso viene appiattito al livello medio della parete (texture conservata);
 3. il colore sbiancato viene riportato al magenta della parete.

Uso:
    python3 scripts/remove_flash.py photo/input_flash -o photo/out_flash
"""
import argparse
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter
from rembg import new_session, remove

EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def make_session(model):
    opts = ort.SessionOptions()
    opts.enable_cpu_mem_arena = False
    opts.enable_mem_pattern = False
    return new_session(model, sess_opts=opts)


def subject_mask(img, session, feather):
    m = remove(img, session=session, only_mask=True, post_process_mask=True)
    m = m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(feather))
    return np.asarray(m).astype(np.float32) / 255.0


def fix(path, out_dir, session, strength, feather):
    img = Image.open(path).convert("RGB")
    a = np.asarray(img).astype(np.float32)
    h, w = a.shape[:2]
    mk = subject_mask(img, session, feather)
    bg = mk < 0.02

    # "bianchezza": la parete magenta ha il verde quasi a zero, il riflesso no
    green = a[..., 1]
    wall_g = np.percentile(green[bg], 50)
    whiteness = np.clip((green - wall_g - 15) / 120.0, 0, 1)
    whiteness[~bg] = 0

    # 1) inpainting del nucleo bruciato (lavoro a metà risoluzione per regioni grandi)
    core = ((green > 170) & bg).astype(np.uint8) * 255
    core = cv2.dilate(core, np.ones((9, 9), np.uint8))
    # il soggetto non deve "sanguinare" nell'inpainting: lo marchiamo come da ricostruire solo nel nucleo
    src = a.copy()
    if core.any():
        s = 0.5
        small = cv2.resize(src, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        csmall = cv2.resize(core, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
        inp = cv2.inpaint(np.clip(small, 0, 255).astype(np.uint8), csmall, 25, cv2.INPAINT_TELEA)
        inp = cv2.resize(inp, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32)
        cm = cv2.GaussianBlur(core.astype(np.float32) / 255.0, (0, 0), 6)[..., None]
        src = cm * inp + (1 - cm) * src

    # 2) appiattisci l'alone: guadagno = livello parete / luminosità locale (molto sfocata)
    lum = src.max(axis=2)
    wall_level = np.percentile(lum[bg & (whiteness == 0)], 92)
    lum_bg = np.where(bg, lum, wall_level)
    k = int(max(h, w) * 0.04) | 1
    local = cv2.GaussianBlur(lum_bg, (0, 0), k / 3)
    gain = np.clip(wall_level / np.maximum(local, 1), 0.25, 1.0)
    gain = 1 - strength * (1 - gain)
    flat = src * gain[..., None]

    # 3) riporta il colore al magenta della parete dove il flash l'ha sbiancato
    wall_px = a[bg & (whiteness == 0) & (lum > np.percentile(lum[bg], 40))]
    tint = wall_px.mean(0) if len(wall_px) else np.array([230, 20, 200], np.float32)
    tint = tint / tint.max()
    fl = flat.max(axis=2, keepdims=True)
    recol = fl * tint[None, None, :]
    wsm = cv2.GaussianBlur(whiteness, (0, 0), 4)[..., None] * strength
    fixed_bg = wsm * recol + (1 - wsm) * flat

    # soggetto intatto: nelle zone di soggetto si usa l'originale
    m3 = mk[..., None]
    out = m3 * a + (1 - m3) * fixed_bg
    out_dir.mkdir(parents=True, exist_ok=True)
    dst = out_dir / (Path(path).stem + "_noflash.jpg")
    Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(dst, quality=95, subsampling=0)
    return dst


def main():
    p = argparse.ArgumentParser()
    p.add_argument("inputs", nargs="+")
    p.add_argument("-o", "--out", default="photo/out_flash")
    p.add_argument("--strength", type=float, default=1.0, help="0-1 quanto togliere il riflesso")
    p.add_argument("--model", default="birefnet-general")
    p.add_argument("--feather", type=float, default=2.0)
    args = p.parse_args()
    session = make_session(args.model)
    files = []
    for i in args.inputs:
        ip = Path(i)
        files += sorted(f for f in ip.iterdir() if f.suffix.lower() in EXTS) if ip.is_dir() else [ip]
    for f in files:
        print("->", fix(f, Path(args.out), session, args.strength, args.feather), flush=True)


if __name__ == "__main__":
    main()
