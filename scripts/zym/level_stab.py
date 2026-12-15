import subprocess, numpy as np
from skimage import color
cuts=[0,1.16667,2.66667,3.79167,5.25,8.41667,10.2917,16.7917,21.0833,23.8333,26.3333,29.7083,32.2083,34.7083,36.0417,38,39.9167,42.1667,45.3333,47.9583,51.4167,52.2917,53.5833,56.875,61.9583,65.2083,67.125,69.125,71.25,73.625,75.375,76.9167,79.0417,81.1667,82.875,84.375,86.5]
st=[]
for k in range(len(cuts)-1):
    fr=[]
    for t in np.linspace(cuts[k]+0.1,cuts[k+1]-0.1,6):
        raw=subprocess.run(f"ffmpeg -v error -ss {t} -i g2.mp4 -frames:v 1 -vf scale=180:320 -f rawvideo -pix_fmt rgb24 -",shell=True,capture_output=True).stdout
        fr.append(np.frombuffer(raw,np.uint8).reshape(320,180,3))
    lab=color.rgb2lab(np.stack(fr)/255.)
    L,a,b=lab[...,0],lab[...,1],lab[...,2]
    st.append((L.mean(),L.std(),a.mean(),b.mean(),np.hypot(a,b).mean()))
st=np.array(st)
med=np.median(st,axis=0)
print('median Lm %.1f Ls %.1f a %.1f b %.1f C %.1f'%tuple(med)); np.save('st.npy',st)
N=33;g=np.linspace(0,1,N)
B,G,R=np.meshgrid(g,g,g,indexing='ij')
grid=np.stack([R,G,B],-1).reshape(-1,3)
glab=color.rgb2lab(grid.reshape(1,-1,3)).reshape(-1,3)
parts=[];labels=[]
for k,(Lm,Ls,am,bm,Cm) in enumerate(st):
    EXTRA={7:4.0,9:4.0,4:3.0,6:3.0,23:2.0}
    if Lm<51: tLm=Lm+(51-Lm)*0.8
    elif Lm>58: tLm=Lm-(Lm-58)*0.4
    else: tLm=Lm
    tLm+=EXTRA.get(k,0)
    kL=np.clip(1+(med[1]/Ls-1)*0.5,0.88,1.15)
    da=(med[2]-am)*0.6; db=(med[3]-bm)*0.6
    Cn=np.hypot(glab[:,1],glab[:,2])
    kC=np.clip(13.5/max(Cm,1),0.85,1.6)
    kC=1+(kC-1)*0.85
    Ln=np.clip((glab[:,0]-Lm)*kL+tLm,0,100)
    out=color.lab2rgb(np.stack([Ln,(glab[:,1]+da)*kC,(glab[:,2]+db)*kC],-1).reshape(1,-1,3)).reshape(-1,3)
    out=np.clip(out,0,1)
    with open(f'luts/m{k}.cube','w') as f:
        f.write(f"LUT_3D_SIZE {N}\n")
        for r in out: f.write(f"{r[0]:.5f} {r[1]:.5f} {r[2]:.5f}\n")
    parts.append(f"[0:v]trim=start={cuts[k]}:end={cuts[k+1]},setpts=PTS-STARTPTS,vidstabtransform=input=trf/{k}.trf:smoothing=18:optzoom=1:interpol=bicubic,unsharp=5:5:0.35,lut3d=luts/m{k}.cube[v{k}]")
    labels.append(f"[v{k}]")
    print(k,'L%.0f->%.0f C%.1f kC%.2f'%(Lm,tLm,Cm,kC),end=' | ')
open('norm2.txt','w').write(";\n".join(parts)+";\n"+"".join(labels)+f"concat=n={len(labels)}:v=1:a=0,format=yuv420p[out]")
