"""Track the speaker's head position (normalised x, y of the top of the person
mask) every 0.5 s with MediaPipe's selfie segmenter, for a following zoom.

python3 scripts/track_head.py <in.mp4> <out.json> <selfie_multiclass_256x256.tflite>
"""
import sys, json, subprocess, numpy as np, mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

src, out, model = sys.argv[1:4]
W, H, STEP = 720, 1280, 0.5
seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=mpt.BaseOptions(model_asset_path=model), output_confidence_masks=True))
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps={1/STEP}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
pts = []
i = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    rgb = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb)))
    masks = r.confidence_masks
    # Classes: 0 background, 1 hair, 2 body skin, 3 face skin, 4 clothes, 5 other.
    face = np.squeeze(masks[3].numpy_view() + masks[1].numpy_view())
    ys, xs = np.nonzero(face > 0.5)
    if len(xs) > 30:
        pts.append([round(i * STEP, 2), round(float(np.median(xs)) / face.shape[1], 3), round(float(np.median(ys)) / face.shape[0], 3), int(len(xs))])
    else:
        pts.append([round(i * STEP, 2), None, None, 0])
    i += 1
json.dump(pts, open(out, "w"))
print("samples", len(pts), "found", sum(1 for p in pts if p[1] is not None))
