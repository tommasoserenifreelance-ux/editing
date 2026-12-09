# Apply even_face (skinsmooth.py) to the left-hand person's face (Elena), tracked per frame.
# usage: evenvideo.py W H HAAR_DIR < raw bgr24 > raw bgr24
import sys, os, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from skinsmooth import even_face, even_face_strong
from eyebag import fix_bag
MODE = sys.argv[4] if len(sys.argv) > 4 else "even"   # even | strong | bag
import json
TRACK = json.load(open(sys.argv[5])) if len(sys.argv) > 5 else None   # per-frame (cx,cy,sz) from track_pass.py
W,H=int(sys.argv[1]),int(sys.argv[2]); haar=sys.argv[3]
fr=cv2.CascadeClassifier(haar+'/haarcascade_frontalface_alt2.xml'); pr=cv2.CascadeClassifier(haar+'/haarcascade_profileface.xml')
sc=960/W
def detect(img):
    g=cv2.equalizeHist(cv2.cvtColor(cv2.resize(img,(960,int(H*sc))),cv2.COLOR_BGR2GRAY)); out=[]
    for c,flip in ((fr,False),(pr,False),(pr,True)):
        gg=cv2.flip(g,1) if flip else g
        for (x,y,w,h) in c.detectMultiScale(gg,1.1,4,minSize=(45,45)):
            if flip: x=960-x-w
            if (y+h/2)/sc<H*0.6 and 45<w<170 and (x+w/2)/sc<W/2: out.append(((x+w/2)/sc,(y+h/2)/sc,w/sc))
    return out
t=None; n=W*H*3; k=0; seen=0
while True:
    buf=sys.stdin.buffer.read(n)
    if len(buf)<n: break
    f=np.frombuffer(buf,np.uint8).reshape(H,W,3).copy()
    if TRACK is not None:
        t=tuple(TRACK[min(k,len(TRACK)-1)])
    elif k%3==0:
        d=detect(f)
        if d:
            nb=max(d,key=lambda r:r[2]); seen+=1
            t=nb if t is None else tuple(0.6*a+0.4*b for a,b in zip(t,nb))
    if t is not None: f={"even": even_face, "strong": even_face_strong, "bag": fix_bag}[MODE](f,*t)
    sys.stdout.buffer.write(f.tobytes()); k+=1
sys.stderr.write(f"frames {k}, detections {seen}\n")
