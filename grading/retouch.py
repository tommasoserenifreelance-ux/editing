# Two face-only touch-ups on the client's graded export (any resolution):
#  1) skin hue rotated toward red on the vectorscope (onto the skin tone line)
#  2) highlights on the right-hand person's face (Alice) lowered by ~3 IRE
# usage: retouch.py W H HAAR_DIR [ROT_DEG LEFT_IRE RIGHT_IRE] < raw bgr24 > raw bgr24
#   LEFT/RIGHT_IRE: luma change on that person's face (negative = darker highlights, positive = lifted mids)
import sys, numpy as np, cv2
W,H=int(sys.argv[1]),int(sys.argv[2]); haar=sys.argv[3]
ROT=np.radians(float(sys.argv[4]) if len(sys.argv)>4 else -5.0)
DY={0:float(sys.argv[5]) if len(sys.argv)>5 else 0.0, 1:float(sys.argv[6]) if len(sys.argv)>6 else -3.0}
fr=cv2.CascadeClassifier(haar+'/haarcascade_frontalface_alt2.xml'); pr=cv2.CascadeClassifier(haar+'/haarcascade_profileface.xml')
sc=960/W
def detect(img):
    g=cv2.equalizeHist(cv2.cvtColor(cv2.resize(img,(960,int(H*sc))),cv2.COLOR_BGR2GRAY)); out=[]
    for c,flip in ((fr,False),(pr,False),(pr,True)):
        gg=cv2.flip(g,1) if flip else g
        for (x,y,w,h) in c.detectMultiScale(gg,1.1,4,minSize=(45,45)):
            if flip: x=960-x-w
            if (y+h/2)/sc<H*0.6 and 45<w<170: out.append(((x+w/2)/sc,(y+h/2)/sc,w/sc))
    return out
track={0:None,1:None}; n=W*H*3; k=0; seen=[0,0]
c,s_=np.cos(ROT),np.sin(ROT)
while True:
    buf=sys.stdin.buffer.read(n)
    if len(buf)<n: break
    f=np.frombuffer(buf,np.uint8).reshape(H,W,3).copy()
    if k%3==0:
        for (cx,cy,sz) in detect(f):
            side=0 if cx<W/2 else 1; t=track[side]
            track[side]=(cx,cy,sz) if t is None else tuple(0.6*a+0.4*b for a,b in zip(t,(cx,cy,sz))); seen[side]+=1
    for side in (0,1):
        t=track[side]
        if t is None: continue
        cx,cy,sz=t; ax,ay=int(sz*0.5),int(sz*0.72); cyo=cy+sz*0.08; pad=int(sz*0.25)
        x0,x1=max(0,int(cx-ax-pad)),min(W,int(cx+ax+pad)); y0,y1=max(0,int(cyo-ay-pad)),min(H,int(cyo+ay+pad))
        if x1<=x0 or y1<=y0: continue
        m=np.zeros((y1-y0,x1-x0),np.float32)
        cv2.ellipse(m,(int(cx-x0),int(cyo-y0)),(ax,ay),0,0,360,1.0,-1)
        m=cv2.GaussianBlur(m,(0,0),sz*0.08)
        ycc=cv2.cvtColor(f[y0:y1,x0:x1],cv2.COLOR_BGR2YCrCb).astype(np.float32)
        Y,Cr,Cb=ycc[...,0],ycc[...,1]-128,ycc[...,2]-128
        sk=np.clip((Cr-3)/8,0,1)*np.clip((2-Cb)/8,0,1)*np.clip((Y-50)/20,0,1)
        w=m*sk
        # rotate chroma toward red, weighted
        Cb2=Cb*c-Cr*s_; Cr2=Cb*s_+Cr*c
        Cb=Cb+(Cb2-Cb)*w; Cr=Cr+(Cr2-Cr)*w
        d=DY[side]*2.19
        if d<0: Y=Y+d*w*np.clip((Y-140)/40,0,1)          # pull highlights down
        elif d>0: Y=Y+d*w*np.clip(1-np.abs(Y-110)/80,0,1)  # lift midtones
        ycc=np.stack([Y,Cr+128,Cb+128],-1)
        f[y0:y1,x0:x1]=cv2.cvtColor(np.clip(ycc,0,255).astype(np.uint8),cv2.COLOR_YCrCb2BGR)
    sys.stdout.buffer.write(f.tobytes()); k+=1
sys.stderr.write(f"frames {k}, detections left/right {seen}\n")
