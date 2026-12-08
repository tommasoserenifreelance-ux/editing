"""Magnesio IG pre-edit builder (two horizontal sources -> 9:16).
usage: mag_build.py SECT.json OUT SPEED [dry]
SECT: list of sections; each a list of ranges [src, a, b, (lead_keep)].
"""
import json, subprocess, sys, numpy as np
S = '/tmp/claude-0/-home-user-editing/80a2e44c-55fb-5633-9cd2-a538b271aca0/scratchpad/mag/'
WP = S + 'parts/'
SECT, OUT, SPEED = json.load(open(sys.argv[1])), sys.argv[2], float(sys.argv[3]); DRY = len(sys.argv) > 4
DB = {f: np.load(S + f + '_db.npy') for f in ('m1', 'm2')}
TH = -42; MIN = 30; KEEP_AFTER = 0.13; KEEP_BEFORE = 0.09
pieces = []; z = 0
for sec in SECT:
    z ^= 1  # framing changes only at section transitions
    for ri, rng in enumerate(sec):
        f, a, b = rng[0], rng[1], rng[2]
        lead_keep = rng[3] if len(rng) > 3 else KEEP_BEFORE
        db = DB[f]; i0, i1 = int(a * 100), int(b * 100); q = db[i0:i1] < TH; s = None; cur = a
        for i in range(len(q) + 1):
            on = i < len(q) and q[i]
            if on and s is None: s = i
            if not on and s is not None:
                if i - s >= MIN and s == 0 and i < len(q):
                    cur = a + i / 100 - lead_keep
                elif i - s >= MIN and i == len(q) and s > 0:
                    pieces.append([f, cur, a + s / 100 + KEEP_AFTER, z]); cur = None
                elif i - s >= MIN and s > 0 and i < len(q):
                    ps = a + s / 100 + KEEP_AFTER; pe = a + i / 100 - KEEP_BEFORE
                    if pe > ps:
                        pieces.append([f, cur, ps, z]); cur = pe
                s = None
        if cur is not None: pieces.append([f, cur, b, z])
q24 = lambda t: round(t * 24) / 24
pieces = [[f, q24(a), q24(b), z] for f, a, b, z in pieces if q24(b) - q24(a) >= 2 / 24]
tot = sum(b - a for f, a, b, z in pieces); print(len(pieces), 'pieces raw', round(tot, 2), '-> out', round(tot / SPEED, 2))
json.dump(pieces, open(S + 'pieces.json', 'w'))
if DRY: sys.exit()
F = ["crop=472:840:744:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6", "crop=420:746:770:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.6"]  # above window sill / curtain hem
subprocess.run(f'mkdir -p {WP}; rm -f {WP}p*.mp4', shell=True)
L = open(WP + 'list.txt', 'w')
for n, (f, a, b, z) in enumerate(pieces):
    d = b - a; o = f'{WP}p{n:03d}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.4f}', '-i', S + f + '.mov', '-t', f'{d:.4f}', '-vf', F[z] + ',fps=30,setsar=1',
        '-af', f'afade=t=in:d=0.006,afade=t=out:st={max(0, d - 0.008):.4f}:d=0.008', '-c:v', 'libx264', '-preset', 'fast', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', o], check=True)
    L.write(f"file '{o}'\n")
L.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', WP + 'list.txt', '-filter_complex', f'[0:v]setpts=PTS/{SPEED},fps=30[v];[0:a]atempo={SPEED},loudnorm=I=-15:TP=-1.5:LRA=9[a]', '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', OUT], check=True)
print('done')
