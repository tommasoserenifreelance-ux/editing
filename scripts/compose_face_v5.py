#!/usr/bin/env python3
"""Versione 5: base = immagine ritoccata (ChatGPT) + VOLTO originale ad alta risoluzione.

1. il ritocco viene allineato al pixel sull'originale (SIFT + omografia, poi flusso ottico sulla persona)
   e portato alla risoluzione dell'originale -> sfondo, capelli e mani puliti, senza flash
2. dettaglio fine (nitidezza) dell'originale riportato su capelli/pelle/vestiti, tranne dove il flash
   aveva bruciato tutto
3. il volto originale (rilevato con YuNet) viene rimesso intero, con sfumatura morbida e
   raccordo di luce sul bordo, quindi niente stacchi

Uso:
    python3 scripts/compose_face_v5.py --orig photo/input_flash --bg photo/input_chat -o photo/chat_face_v5
"""
import argparse, glob, os, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from rembg import remove

sys.path.insert(0, os.path.dirname(__file__))
from club_bg import make_session  # noqa: E402
from compose_bg import feats, homography  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
YUNET = ROOT / "models" / "face_detection_yunet_2023mar.onnx"


def gb(x, s):
    return cv2.GaussianBlur(x, (0, 0), s)


def gb3(x, s):
    return np.dstack([gb(x[..., i], s) for i in range(3)])


def flow_align(ref, mov):
    to8 = lambda x: cv2.cvtColor(np.clip(x * 255, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)
    cl = cv2.createCLAHE(2.0, (8, 8))
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    f = dis.calc(cl.apply(to8(ref)), cl.apply(to8(mov)), None)
    f = np.dstack([gb(f[..., 0], 3), gb(f[..., 1], 3)])
    h, w = ref.shape[:2]
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    return cv2.remap(mov, gx + f[..., 0], gy + f[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def face_mask(img_bgr, grow):
    h, w = img_bgr.shape[:2]
    s = 0.5
    sm = cv2.resize(img_bgr, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    det = cv2.FaceDetectorYN.create(str(YUNET), "", (sm.shape[1], sm.shape[0]), 0.6)
    _, faces = det.detect(sm)
    m = np.zeros((h, w), np.float32)
    if faces is None:
        return m, None
    for fc in faces:
        x, y, fw, fh = fc[:4] / s
        cx, cy = x + fw / 2, y + fh * 0.47
        ax, ay = fw * 0.5 * grow, fh * 0.56 * grow
        cv2.ellipse(m, (int(cx), int(cy)), (int(ax), int(ay)), 0, 0, 360, 1.0, -1)
    return m, faces[0][:4] / s


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--orig", required=True)
    p.add_argument("--bg", required=True)
    p.add_argument("-o", "--out", default="photo/chat_face_v5")
    p.add_argument("--model", default="birefnet-general")
    p.add_argument("--grow", type=float, default=0.95, help="dimensione area volto")
    p.add_argument("--detail", type=float, default=1.0, help="quanto dettaglio originale riportare (0-1)")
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
        bgr = cv2.imread(o, cv2.IMREAD_COLOR)
        a = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32) / 255
        h, w = a.shape[:2]
        c = cv2.cvtColor(cv2.imread(b, cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
        c = cv2.warpPerspective(c, H, (w, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
        valid = cv2.warpPerspective(np.ones((h, w), np.float32), H, (w, h))[..., None]
        c = np.clip(valid * c + (1 - valid) * a, 0, 1)

        orig = Image.fromarray(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))
        alpha = np.asarray(remove(orig, session=session, only_mask=True)).astype(np.float32) / 255
        base = c.copy()
        fm, box = face_mask(bgr, args.grow)
        # tono pelle: porta la persona del ritocco ai colori dell'originale (misurati sul volto)
        if box is not None:
            core = fm > 0.5
            gain = (a[core].mean(0) + 1e-3) / (c[core].mean(0) + 1e-3)
            gain = gain / gain.max() * min(gain.max(), 1.25)
            ps = gb(cv2.dilate(alpha, np.ones((15, 15), np.uint8)), 10)[..., None]
            base = np.clip(base * (1 + ps * (gain[None, None, :] - 1)), 0, 1)

        # dettaglio originale (alte frequenze) sulla persona, non dove era bruciato
        lum = a.max(axis=2)
        burnt = gb(np.clip((gb(lum, 2) - 0.90) / 0.08, 0, 1), 4)
        detail = a - gb3(a, 1.5)
        # solo dove ritocco e originale combaciano (stessa forma e luce simile): niente doppioni
        hp_a = gb(np.abs(detail).mean(axis=2), 3)
        dc = base - gb3(base, 1.5)
        hp_c = gb(np.abs(dc).mean(axis=2), 3)
        num = gb((detail * dc).sum(axis=2), 4)
        den = np.sqrt(gb((detail ** 2).sum(axis=2), 4) * gb((dc ** 2).sum(axis=2), 4)) + 1e-6
        corr = np.clip((num / den - 0.15) / 0.45, 0, 1)
        same = np.clip(1 - (np.abs(gb3(a, 6) - gb3(base, 6)).max(axis=2) - 0.08) / 0.15, 0, 1)
        match = gb(corr * same, 3)
        wd = (gb(alpha, 2) * (1 - burnt) * match * args.detail)[..., None]
        base = np.clip(base + wd * detail, 0, 1)

        # volto originale, con raccordo di luce sul bordo della sfumatura
        if box is not None:
            feather = max(box[2], box[3]) * 0.08
            fm = np.clip(gb(fm, feather) * 1.1, 0, 1)
            # residuo di luce locale sul bordo del volto
            corr = gb3(a, 20) - gb3(base, 20)
            edge = np.clip(gb(fm, feather * 2) - fm, 0, 1)[..., None] * 2
            base = np.clip(base + corr * np.clip(edge, 0, 1) * gb(alpha, 4)[..., None], 0, 1)
            res = fm[..., None] * a + (1 - fm[..., None]) * base
        else:
            print("!! volto non trovato in", o)
            res = base
        dst = out / (Path(o).stem + "_volto_hires.jpg")
        Image.fromarray(np.clip(res * 255 + 0.5, 0, 255).astype(np.uint8)).save(dst, quality=96, subsampling=0)
        if args.debug:
            Image.fromarray((fm * 255).astype(np.uint8)).save(out / (Path(o).stem + "_facemask.png"))
        print(f"-> {dst}  (da {os.path.basename(b)}, {n} punti)", flush=True)


if __name__ == "__main__":
    main()
