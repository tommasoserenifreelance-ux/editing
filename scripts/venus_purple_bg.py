import sys, os, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
maxside, out = int(sys.argv[1]), sys.argv[2]
MASKDIR = os.environ.get("MASKDIR", "masks_bg")
FIX = "fixes"; os.makedirs(out, exist_ok=True)
DARK = np.array([0x04,0x00,0x08],np.float32); MID = np.array([0x40,0x06,0x7A],np.float32); HI = np.array([0x9C,0x2C,0xF2],np.float32)
TINT = float(os.environ.get('TINT', '0'))
SOFT = float(os.environ.get('SOFT', '0'))
GLOW = float(os.environ.get('GLOW', '0.45'))
def clean(m):
    a = np.asarray(m, np.float32) / 255
    a[a < 0.12] = 0
    lab, n = ndimage.label(a > 0.4)
    if n:
        areas = ndimage.sum(np.ones_like(a), lab, range(1, n+1))
        big = areas.max(); h, w = a.shape
        keep = np.zeros(n+1, bool)
        objs = ndimage.find_objects(lab)
        for i, ar in enumerate(areas, 1):
            sl = objs[i-1]
            edge = sl[1].start <= 1 or sl[1].stop >= w - 1
            if ar == big or (ar >= 0.4 * big and not edge): keep[i] = True
        core = keep[lab]
        # extend kept region to its soft edges, drop everything else
        near = ndimage.binary_dilation(core, iterations=max(3, h // 150))
        a = a * near
    return a
for f in sys.argv[3:]:
    name = os.path.basename(f)[:-4]
    im0 = Image.open(f); meta = {k: im0.info[k] for k in ('exif', 'icc_profile') if k in im0.info}
    im = im0.convert('RGB')
    if maxside: im.thumbnail((maxside, maxside))
    w, h = im.size
    m = Image.open(f"{MASKDIR}/{name}.png").convert('L')
    if os.path.exists(f"{FIX}/{name}.png"):
        e = np.asarray(Image.open(f"{FIX}/{name}.png").convert("L").resize(m.size), np.float32) / 255
        m = Image.fromarray((np.asarray(m, np.float32) * (1 - e)).astype(np.uint8))
    if os.path.exists(f"people/{name}.png"):
        k = Image.open(f"people/{name}.png").convert('L').resize(m.size)
        k = k.filter(ImageFilter.MaxFilter(2 * (m.size[0] // 70) + 1)).filter(ImageFilter.GaussianBlur(m.size[0] / 200))
        m = Image.fromarray((np.asarray(m, np.float32) * np.asarray(k, np.float32) / 255).astype(np.uint8))
    a = clean(m)
    am = Image.fromarray((a * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)
    if SOFT:
        # no visible cut: grow the subject a bit, then feather widely
        am = am.filter(ImageFilter.MaxFilter(2 * (w // 700) + 1)).filter(ImageFilter.GaussianBlur(w / SOFT))
    else:
        am = am.filter(ImageFilter.GaussianBlur(max(1, w / 2500)))
    a = np.asarray(am, np.float32)[..., None] / 255
    src = np.asarray(im, np.float32)
    # club background: blurred, duotone-graded to Venus purple, vignetted
    blur = np.asarray(im.filter(ImageFilter.GaussianBlur(w / float(os.environ.get('BLURDIV','110')))), np.float32)
    L = (blur @ np.array([0.299, 0.587, 0.114], np.float32)) / 255
    L = np.clip(L * float(os.environ.get('GAIN','1.2')), 0, 1) ** 0.9
    L = 0.6 * np.tanh(L / 0.6)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    v = np.clip((yy / h - 0.35) / 0.65, 0, 1)  # dark top, purple light coming from below
    d = np.abs(xx / w - 0.5) * 2
    glow = v ** 1.2 * (1 - 0.4 * d) * GLOW
    top = 0.35 + 0.65 * np.clip(yy / h / 0.45, 0, 1)
    del xx, yy, d, v
    t = np.clip(L * top + glow, 0, 1)[..., None]
    lo, mid, hi = DARK, MID, HI
    if TINT:
        # luminance-preserving purple light: blacks stay black, lit areas turn Venus purple
        Ls = (blur @ np.array([0.299, 0.587, 0.114], np.float32)) / 255
        Ls = np.clip(Ls * TINT, 0, 1.0)
        P = np.array([0x8A, 0x1E, 0xE6], np.float32)
        x = Ls[..., None] / 0.33
        bg = P * (1.15 * np.tanh(x / 1.15))
        bg = np.minimum(bg, 255)
        bg = bg * (0.55 + 0.45 * top[..., None])
        t = None
    else:
      bg = np.where(t < 0.5, lo + (mid - lo) * (t / 0.5), mid + (hi - mid) * ((t - 0.5) / 0.5))
    del blur, L, t
    res = src * a + bg * (1 - a)
    Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(f"{out}/{name}.jpg", quality=95 if not maxside else 85, subsampling=0 if not maxside else 2, **(meta if not maxside else {}))
    print(name, flush=True)
