import sys, os
from PIL import Image
from rembg import remove, new_session
model, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
s = new_session(model)
for f in sys.argv[3:]:
    o = f"{out}/{os.path.basename(f)[:-4]}.png"
    if os.path.exists(o): continue
    im = Image.open(f).convert('RGB'); im.thumbnail((1600, 1600))
    remove(im, session=s, only_mask=True).save(o)
    print(o, flush=True)
