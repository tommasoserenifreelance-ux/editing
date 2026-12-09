# Apply a skin LUT only inside feathered ellipses around the detected faces.
# usage: faceonly.py LUT.cube HAAR_DIR < raw rgb24 1920x1080 > raw rgb24
import sys, numpy as np, cv2
W,H=1920,1080
lut_path,haar=sys.argv[1],sys.argv[2]
rows=[l.split() for l in open(lut_path) if l[:1].isdigit() or l[:1]=='-' or (l[:1]=='0') ]
N=33
L=np.array([[float(v) for v in r] for r in rows if len(r)==3],np.float32).reshape(N,N,N,3)  # [b][g][r]
def apply_lut(img):
    x=img.astype(np.float32)/255*(N-1)
    i0=np.clip(np.floor(x).astype(int),0,N-2); f=x-i0
    r0,g0,b0=i0[...,0],i0[...,1],i0[...,2]; fr,fg,fb=f[...,0:1],f[...,1:2],f[...,2:3]
    def at(db,dg,dr): return L[b0+db,g0+dg,r0+dr]
    c00=at(0,0,0)*(1-fr)+at(0,0,1)*fr; c01=at(0,1,0)*(1-fr)+at(0,1,1)*fr
    c10=at(1,0,0)*(1-fr)+at(1,0,1)*fr; c11=at(1,1,0)*(1-fr)+at(1,1,1)*fr
    c0=c00*(1-fg)+c01*fg; c1=c10*(1-fg)+c11*fg
    return np.clip((c0*(1-fb)+c1*fb)*255,0,255)
fr=cv2.CascadeClassifier(haar+'/haarcascade_frontalface_alt2.xml'); pr=cv2.CascadeClassifier(haar+'/haarcascade_profileface.xml')
def detect(img):
    g=cv2.equalizeHist(cv2.cvtColor(cv2.resize(img,(W//2,H//2)),cv2.COLOR_RGB2GRAY))
    out=[]
    for c,flip in ((fr,False),(pr,False),(pr,True)):
        gg=cv2.flip(g,1) if flip else g
        for (x,y,w,h) in c.detectMultiScale(gg,1.1,4,minSize=(45,45)):
            if flip: x=W//2-x-w
            x,y,w,h=2*x,2*y,2*w,2*h
            if y+h/2<650 and 90<w<320: out.append((x+w/2,y+h/2,w))
    return out
track={0:None,1:None}   # left / right person: (cx,cy,size)
n=W*H*3; k=0; seen=[0,0]
while True:
    buf=sys.stdin.buffer.read(n)
    if len(buf)<n: break
    f=np.frombuffer(buf,np.uint8).reshape(H,W,3).copy()
    if k%3==0:
        for (cx,cy,s) in detect(f):
            side=0 if cx<W/2 else 1
            t=track[side]
            track[side]=(cx,cy,s) if t is None else tuple(0.6*a+0.4*b for a,b in zip(t,(cx,cy,s)))
            seen[side]+=1
    for side in (0,1):
        t=track[side]
        if t is None: continue
        cx,cy,s=t
        ax,ay=int(s*0.42),int(s*0.62)
        pad=40
        x0,x1=max(0,int(cx-ax-pad)),min(W,int(cx+ax+pad)); y0,y1=max(0,int(cy-ay-pad+s*0.08)),min(H,int(cy+ay+pad+s*0.08))
        if x1<=x0 or y1<=y0: continue
        m=np.zeros((y1-y0,x1-x0),np.float32)
        cv2.ellipse(m,(int(cx-x0),int(cy+s*0.08-y0)),(ax,ay),0,0,360,1.0,-1)
        m=cv2.GaussianBlur(m,(0,0),18)[...,None]
        crop=f[y0:y1,x0:x1].astype(np.float32)
        f[y0:y1,x0:x1]=(crop*(1-m)+apply_lut(f[y0:y1,x0:x1])*m).astype(np.uint8)
    sys.stdout.buffer.write(f.tobytes()); k+=1
sys.stderr.write(f"frames {k}, detections left/right {seen}\n")
