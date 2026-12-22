"""Zinco & Selenio pre-edit builder (IG 9:16) from two 1080p/24 clips (long1.mov + long2.mov).
usage: met_build.py yt|ig SECT.json OUT SPEED [dry]
SECT: list of sections; each a list of ranges [a, b, (lead_keep)] on the a+b timeline.
Framing (wide/close) changes only at section starts and where content was removed between ranges.
"""
import json, subprocess, sys, numpy as np
S = '/tmp/claude-0/s/113747967648/scratchpad/n4/'
MODE, SECT, OUT, SPEED = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3], float(sys.argv[4]); DRY = len(sys.argv) > 5
WP = S + f'{MODE}_parts/'
db = np.load(S + 'db.npy'); SEAM = 79.875
TH = -40; MIN = 20; KEEP_AFTER = 0.12; KEEP_BEFORE = 0.08
pieces = []; z = 1
for sec in SECT:
    z ^= 1
    for ri, rng in enumerate(sec):
        a, b = rng[0], rng[1]
        lead_keep = rng[2] if len(rng) > 2 else KEEP_BEFORE
        if ri > 0: z ^= 1  # removed content between ranges: change framing so the jump reads as a cut
        i0, i1 = int(a * 100), int(b * 100); q = db[i0:i1] < TH; s = None; cur = a
        for i in range(len(q) + 1):
            on = i < len(q) and q[i]
            if on and s is None: s = i
            if not on and s is not None:
                if i - s >= MIN and s == 0 and i < len(q):
                    cur = a + i / 100 - lead_keep
                elif i - s >= MIN and i == len(q) and s > 0:
                    pieces.append([cur, a + s / 100 + KEEP_AFTER, z]); cur = None
                elif i - s >= MIN and s > 0 and i < len(q):
                    ps = a + s / 100 + KEEP_AFTER; pe = a + i / 100 - KEEP_BEFORE
                    if pe > ps:
                        pieces.append([cur, ps, z]); cur = pe
                s = None
        if cur is not None: pieces.append([cur, b, z])
q50 = lambda t: round(t * 24) / 24
pieces = [[q50(a), q50(b), z] for a, b, z in pieces if q50(b) - q50(a) >= 0.08]
tot = sum(b - a for a, b, z in pieces); print(len(pieces), 'pieces raw', round(tot, 2), '-> out', round(tot / SPEED, 2))
json.dump(pieces, open(S + f'pieces_{MODE}.json', 'w'))
if DRY: sys.exit()
if MODE == 'yt':
    F = ["scale=1920:1080:flags=lanczos", "crop=2880:1620:400:40,scale=1920:1080:flags=lanczos"]
else:
    F = ["crop=472:840:744:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6", "crop=420:746:770:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6"]  # above window sill / curtain hem
subprocess.run(f'mkdir -p {WP}; rm -f {WP}p*.mp4', shell=True)
L = open(WP + 'list.txt', 'w'); n = 0
for a, b, z in pieces:
    segs = [('long1.mov', a, b)] if b <= SEAM else ([('long2.mov', a - SEAM, b - SEAM)] if a >= SEAM else [('long1.mov', a, SEAM), ('long2.mov', 0, b - SEAM)])
    for f, x0, x1 in segs:
        d = x1 - x0
        if d < 0.04: continue
        o = f'{WP}p{n:03d}.mp4'; n += 1
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{x0:.4f}', '-i', S + 'src/' + f, '-t', f'{d:.4f}', '-vf', F[z] + ',fps=30,setsar=1',
            '-af', f'highpass=f=60,afade=t=in:d=0.006,afade=t=out:st={max(0, d - 0.008):.4f}:d=0.008', '-c:v', 'libx264', '-preset', 'fast', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', o], check=True)
        L.write(f"file '{o}'\n")
L.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', WP + 'list.txt', '-filter_complex', f'[0:v]setpts=PTS/{SPEED},fps=30[v];[0:a]atempo={SPEED},loudnorm=I=-15:TP=-1.5:LRA=9[a]', '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', OUT], check=True)
print('done')
