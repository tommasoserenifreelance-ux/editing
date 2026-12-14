# For each photo: detect people, pick the main subject(s), save a "keep" mask (white = subject)
import sys, os, numpy as np
from PIL import Image
from ultralytics import YOLO
FORCE = {'DSC05943':1,'DSC05989':2,'DSC05990':2,'DSC05991':2,'DSC05992':2,'DSC05993':2}
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
m = YOLO('/tmp/claude-0/s/990423942184/scratchpad/yolo/yolo11x-seg.pt')
for f in sys.argv[2:]:
    name = os.path.basename(f)[:-4]
    im = Image.open(f).convert('RGB'); im.thumbnail((1600, 1600)); W, H = im.size
    r = m.predict(np.asarray(im)[..., ::-1], classes=[0], conf=0.25, retina_masks=True, verbose=False)[0]
    keep = np.zeros((H, W), np.uint8)
    if r.masks is not None:
        ms = r.masks.data.cpu().numpy() > 0.5
        boxes = r.boxes.xyxy.cpu().numpy()
        areas = ms.sum((1, 2)).astype(float)
        # score: size, closeness to center, and brightness (flash-lit subject)
        lum = np.asarray(im.convert('L'), np.float32)
        sc = []
        for k in range(len(ms)):
            x0, y0, x1, y1 = boxes[k]; cx = (x0 + x1) / 2 / W
            sc.append(areas[k] * (1.2 - abs(cx - 0.5)) * (lum[ms[k]].mean() + 20))
        sc = np.array(sc); best = sc.argmax()
        sel = [best]
        bx = boxes[best]
        for k in range(len(ms)):
            if k == best: continue
            x0, y0, x1, y1 = boxes[k]
            # companions: similar scale, similar brightness, overlapping/adjacent and not cut by the frame
            if sc[k] > 0.45 * sc[best] and (y1 - y0) > 0.6 * (bx[3] - bx[1]) and x0 > 2 and x1 < W - 2:
                sel.append(k)
        if name in FORCE: sel = list(np.argsort(-sc)[:FORCE[name]])
        for k in sel: keep |= ms[k]
        print(name, len(ms), 'people, kept', len(sel), flush=True)
    else:
        keep[:] = 1; print(name, 'no people', flush=True)
    Image.fromarray(keep * 255).save(f"{out}/{name}.png")
