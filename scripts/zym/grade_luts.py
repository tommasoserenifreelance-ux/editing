import subprocess, numpy as np, json
from skimage import color
cuts=[0,1.16667,2.66667,3.79167,5.25,8.41667,10.2917,16.7917,21.0833,23.8333,26.3333,29.7083,32.2083,34.7083,36.0417,38,39.9167,42.1667,45.3333,47.9583,51.4167,52.2917,53.5833,56.875,61.9583,65.2083,67.125,69.125,71.25,73.625,75.375,76.9167,79.0417,81.1667,82.875,84.375,86.5]
T=dict(Lm=50.0,Ls=24.0,am=3.5,bm=8.0,Cm=13.0)
N=33
g=np.linspace(0,1,N)
B,G,R=np.meshgrid(g,g,g,indexing='ij')  # cube order: R fastest
grid=np.stack([R,G,B],-1).reshape(-1,3)
glab=color.rgb2lab(grid.reshape(1,-1,3)).reshape(-1,3)
parts=[];labels=[];rep=[]
for k in range(len(cuts)-1):
    a0,b0=cuts[k],cuts[k+1]
    fr=[]
    for t in np.linspace(a0+0.1,b0-0.1,6):
        raw=subprocess.run(f"ffmpeg -v error -ss {t} -i dl/ZYM.MILAN.mov -frames:v 1 -vf scale=180:320 -f rawvideo -pix_fmt rgb24 -",shell=True,capture_output=True).stdout
        fr.append(np.frombuffer(raw,np.uint8).reshape(320,180,3))
    lab=color.rgb2lab(np.stack(fr)/255.)
    L,a,b=lab[...,0],lab[...,1],lab[...,2]
    Lm,Ls=L.mean(),L.std(); am,bm=a.mean(),b.mean(); Cm=np.hypot(a-am,b-bm).mean()+1e-3
    sL=0.8; sAB=0.8
    tLm=Lm+(T['Lm']-Lm)*sL
    kL=np.clip(1+(T['Ls']/Ls-1)*0.7,0.8,1.35)
    da=(T['am']-am)*sAB; db=(T['bm']-bm)*sAB
    # chroma scale around neutral after shift
    Cnow=np.hypot(a+da,b+db).mean()
    kC=np.clip(T['Cm']/max(Cnow,1),0.75,1.35)
    Lg,ag,bg=glab[:,0],glab[:,1],glab[:,2]
    Ln=(Lg-Lm)*kL+tLm
    # soft highlight roll-off above 88, lift nothing below 0
    over=np.maximum(Ln-88,0); Ln=np.minimum(Ln,88)+12*(1-np.exp(-over/12))
    Ln=np.maximum(Ln,0)
    an=(ag+da)*kC; bn=(bg+db)*kC
    out=color.lab2rgb(np.stack([Ln,an,bn],-1).reshape(1,-1,3)).reshape(-1,3)
    out=np.clip(out,0,1)
    with open(f'luts/s{k}.cube','w') as f:
        f.write(f"LUT_3D_SIZE {N}\n")
        for r in out: f.write(f"{r[0]:.5f} {r[1]:.5f} {r[2]:.5f}\n")
    parts.append(f"[0:v]trim=start={a0}:end={b0},setpts=PTS-STARTPTS,lut3d=luts/s{k}.cube[v{k}]")
    labels.append(f"[v{k}]")
    rep.append(f"{k}:L{Lm:.0f}->{tLm:.0f} kL{kL:.2f} a{am:.1f} b{bm:.1f} kC{kC:.2f}")
print(' | '.join(rep))
open('grade3.txt','w').write(";\n".join(parts)+";\n"+"".join(labels)+f"concat=n={len(labels)}:v=1:a=0,hqdn3d=1.5:1.5:4:4,format=yuv420p[out]")
