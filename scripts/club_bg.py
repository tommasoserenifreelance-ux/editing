#!/usr/bin/env python3
"""Ricolora lo sfondo delle foto con il look "club magenta" della foto di riferimento.

Il soggetto (volto, pelle, vestiti) viene isolato con un modello di segmentazione
e lasciato IDENTICO all'originale: nessun pixel della persona viene modificato.
Solo lo sfondo prende il colore magenta/nero del riferimento.

Uso:
    python3 scripts/club_bg.py foto1.jpg foto2.jpg ... -o photo/out
    python3 scripts/club_bg.py cartella_foto/ -o photo/out --dark 0.7
"""
import argparse
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
REFERENCE = ROOT / "photo" / "reference" / "reference.jpg"
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic"}


def luma(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def make_session(model):
    opts = ort.SessionOptions()
    opts.enable_cpu_mem_arena = False  # evita picchi di RAM con i modelli grandi
    opts.enable_mem_pattern = False
    opts.intra_op_num_threads = 4
    return new_session(model, sess_opts=opts)


def skin_mask(a):
    """Pixel con tono pelle (YCrCb). Il magenta e i viola hanno Cb alto e restano esclusi."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    y = 0.299 * r + 0.587 * g + 0.114 * b
    cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b
    cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b
    sk = (cr > 133) & (cr < 180) & (cb > 75) & (cb < 132) & (y > 25)
    m = Image.fromarray((sk * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(7))
    return m


def subject_mask(img, session, feather, protect_skin=True):
    m = remove(img, session=session, only_mask=True, post_process_mask=True)
    # allarga leggermente la maschera verso l'esterno così capelli/bordi restano originali
    m = m.filter(ImageFilter.MaxFilter(5))
    if protect_skin:
        # pelle vicina al soggetto (gambe, braccia, mani) resta sempre originale
        w = max(img.size)
        near = m.point(lambda v: 255 if v > 64 else 0)
        near = near.resize((img.width // 8, img.height // 8)).filter(ImageFilter.MaxFilter(2 * (w // 160) + 1))
        near = near.resize(img.size)
        sk = np.minimum(np.asarray(skin_mask(np.asarray(img).astype(np.float32))), np.asarray(near))
        m = Image.fromarray(np.maximum(np.asarray(m), sk))
    m = m.filter(ImageFilter.GaussianBlur(feather))
    return np.asarray(m).astype(np.float32) / 255.0


def reference_profile(session):
    ref = Image.open(REFERENCE).convert("RGB")
    a = np.asarray(ref).astype(np.float32)
    mk = subject_mask(ref, session, 2, protect_skin=False)
    bg = a[mk < 0.05]
    lum = luma(bg)
    bright = bg[lum > np.percentile(lum, 90)]
    tint = bright.mean(0)
    tint = tint / tint.max()  # colore magenta normalizzato (R≈1, G≈0.1, B≈0.8)
    return tint, np.sort(lum)


def match_luma(src, ref_sorted, strength):
    """Porta la distribuzione di luminosità dello sfondo verso quella del riferimento."""
    flat = src.ravel()
    order = np.argsort(flat)
    q = np.linspace(0, 1, flat.size)
    idx = (q * (ref_sorted.size - 1)).astype(np.int64)
    matched = np.empty_like(flat)
    matched[order] = ref_sorted[idx]
    return (1 - strength) * flat.reshape(src.shape) + strength * matched.reshape(src.shape)


def process(path, out_dir, session, tint, ref_lum, dark, sat, feather):
    img = Image.open(path).convert("RGB")
    a = np.asarray(img).astype(np.float32)
    mk = subject_mask(img, session, feather)[..., None]

    bg_px = mk[..., 0] < 0.5
    L = luma(a)
    Lm = L.copy()
    if bg_px.any():
        Lm[bg_px] = match_luma(L[bg_px], ref_lum, dark)
    # le zone di bordo usano la stessa curva (interpolata) per evitare salti
    Lm = np.where(bg_px, Lm, L)

    # colorazione magenta: lo sfondo diventa nero -> magenta in base alla luminosità
    tinted = (Lm[..., None] / max(luma(tint[None])[0], 1e-3)) * tint[None, None, :]
    gray = np.repeat(Lm[..., None], 3, axis=2)
    new_bg = np.clip(gray + sat * (tinted - gray), 0, 255)

    out = mk * a + (1 - mk) * new_bg
    out_dir.mkdir(parents=True, exist_ok=True)
    dst = out_dir / (Path(path).stem + "_club.jpg")
    Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(dst, quality=95, subsampling=0)
    return dst


def main():
    p = argparse.ArgumentParser()
    p.add_argument("inputs", nargs="+")
    p.add_argument("-o", "--out", default=str(ROOT / "photo" / "magenta"))
    p.add_argument("--dark", type=float, default=0.75, help="0 = luce sfondo originale, 1 = buio come il riferimento")
    p.add_argument("--sat", type=float, default=1.0, help="intensità del magenta (0-1.3)")
    p.add_argument("--model", default="birefnet-general", help="modello rembg di segmentazione")
    p.add_argument("--feather", type=float, default=3.0, help="sfumatura bordo soggetto in px")
    args = p.parse_args()

    session = make_session(args.model)
    tint, ref_lum = reference_profile(session)
    files = []
    for i in args.inputs:
        ip = Path(i)
        files += sorted(f for f in ip.iterdir() if f.suffix.lower() in EXTS) if ip.is_dir() else [ip]
    for f in files:
        print("->", process(f, Path(args.out), session, tint, ref_lum, args.dark, args.sat, args.feather))


if __name__ == "__main__":
    main()
