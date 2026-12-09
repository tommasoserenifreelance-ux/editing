"""Tight, rhythmic cut: every pause between words is shrunk to its quietest core, then the whole
clip is sped up (pitch preserved).

Usage: python gai_tight_cut.py <src.mov> <words.json> <out.mp4> <out_words.json> [speed] [forced cuts JSON]
"""
import json, subprocess, sys, wave
import numpy as np

src, words_p, out_mp4, out_words = sys.argv[1:5]
SPEED = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
FORCE = json.loads(sys.argv[6]) if len(sys.argv) > 6 else []
PROTECT = json.loads(sys.argv[7]) if len(sys.argv) > 7 else []  # windows never cut (e.g. a fast sentence)
F = 24
# breath kept around words: between sentences almost none, inside a sentence enough to keep soft consonants
PAD_SENT = (0.02, 0.03)  # (after the last word, before the next one)
PAD_WORD = (0.06, 0.08)

w = json.load(open(words_p))
wav = out_mp4 + ".tmp.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", "16000", wav], check=True)
wv = wave.open(wav); a = np.frombuffer(wv.readframes(wv.getnframes()), np.int16).astype(float) / 32768; sr = 16000
hop = 160  # 10 ms
env = np.array([20 * np.log10(np.sqrt(np.mean(a[i:i + hop] ** 2)) + 1e-9) for i in range(0, len(a) - hop, hop)])
dur = len(a) / sr

cuts = []
for p, n in zip(w, w[1:]):
    s, e = p["e"] - 0.05, n["s"] + 0.05  # search a little inside the word edges (timestamps are loose)
    if e - s < 0.14 or any(not (e <= a0 or s >= b0) for a0, b0 in PROTECT):
        continue
    sentence_end = p["w"].rstrip()[-1:] in ".?!"
    pad_after, pad_before = PAD_SENT if sentence_end else PAD_WORD
    seg = env[int(s * 100):int(e * 100)]
    if len(seg) == 0:
        continue
    floor = seg.min()
    quiet = seg < (-16 if sentence_end else -19)  # quiet core (speech sits around -5..-12 dB; breaths count as quiet between sentences)
    # longest quiet run
    best, cur, bs = (0, 0), 0, 0
    for i, q in enumerate(quiet):
        if q:
            if cur == 0: bs = i
            cur += 1
            if cur > best[1] - best[0]: best = (bs, bs + cur)
        else:
            cur = 0
    qs, qe = s + best[0] / 100, s + best[1] / 100
    cs, ce = qs + pad_after, qe - pad_before
    if ce - cs >= (0.03 if sentence_end else 0.06):
        cuts.append((cs, ce))
for a0, b0 in FORCE:
    cuts.append((a0, b0))
cuts.sort()
# merge overlaps
merged = []
for c in cuts:
    if merged and c[0] <= merged[-1][1]:
        merged[-1] = (merged[-1][0], max(merged[-1][1], c[1]))
    else:
        merged.append(c)
keep, t = [], 0.0
if w[0]["s"] > 0.2:
    t = max(0, w[0]["s"] - 0.1)
for s, e in merged:
    if s > t: keep.append((t, s))
    t = e
keep.append((t, min(dur, w[-1]["e"] + 0.5)))
keep = [(round(s * F), round(e * F)) for s, e in keep]
keep = [(s, e) for s, e in keep if e > s]

def remap(x):
    acc = 0
    for s, e in keep:
        s /= F; e /= F
        if x < s: return acc / SPEED
        if x <= e: return (acc + x - s) / SPEED
        acc += e - s
    return acc / SPEED

nw = [{**x, "s": round(remap(x["s"]), 3), "e": round(remap(x["e"]), 3)} for x in w]
json.dump(nw, open(out_words, "w"), ensure_ascii=False)
fc, cat = "", ""
for i, (s, e) in enumerate(keep):
    d = (e - s) / F
    fc += (f"[0:v]trim=start_frame={s}:end_frame={e},setpts=PTS-STARTPTS[v{i}];"
           f"[0:a]atrim={s/F}:{e/F},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={max(0,d-0.01)}:d=0.01[a{i}];")
    cat += f"[v{i}][a{i}]"
fc += f"{cat}concat=n={len(keep)}:v=1:a=1[vc][ac];[vc]setpts=PTS/{SPEED},fps={F}[v];[ac]atempo={SPEED}[a]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k",
                "-ar", "48000", out_mp4], check=True)
json.dump(keep, open(out_mp4.replace(".mp4", "_keep.json"), "w"))
before = sum(e - s for s, e in keep) / F
print("cuts", len(merged), "removed", round(sum(e - s for s, e in merged), 2), "s")
print(f"segments {len(keep)}  kept {before:.2f}s of {dur:.2f}s  -> {before / SPEED:.2f}s at x{SPEED}")
import os; os.remove(wav)
