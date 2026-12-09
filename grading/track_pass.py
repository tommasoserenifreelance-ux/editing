# Pass 1: detect the left-hand face on EVERY frame (960x540 gray input on stdin),
# fill gaps and smooth with a centred (zero-lag) window. Writes JSON [(cx,cy,sz)] in full-res pixels.
import sys, json, numpy as np, cv2
haar, scale, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]   # scale = full_width/960
fr=cv2.CascadeClassifier(haar+'/haarcascade_frontalface_alt2.xml'); pr=cv2.CascadeClassifier(haar+'/haarcascade_profileface.xml')
W,H=960,540; n=W*H; det=[]
prev=None
while True:
    buf=sys.stdin.buffer.read(n)
    if len(buf)<n: break
    g=cv2.equalizeHist(np.frombuffer(buf,np.uint8).reshape(H,W)); c=[]
    for cl,flip in ((fr,False),(pr,False),(pr,True)):
        gg=cv2.flip(g,1) if flip else g
        for (x,y,w,h) in cl.detectMultiScale(gg,1.08,4,minSize=(45,45)):
            if flip: x=W-x-w
            if y+h/2<H*0.6 and 45<w<170 and x+w/2<W/2: c.append((x+w/2,y+h/2,w))
    if c:
        # keep the candidate closest to the previous one (stable identity)
        best=min(c,key=lambda r:(0 if prev is None else (r[0]-prev[0])**2+(r[1]-prev[1])**2)-r[2]*(prev is None))
        prev=best; det.append(best)
    else: det.append(None)
N=len(det); arr=np.full((N,3),np.nan)
for i,d in enumerate(det):
    if d: arr[i]=d
idx=np.arange(N)
for k in range(3):
    ok=~np.isnan(arr[:,k]); arr[:,k]=np.interp(idx,idx[ok],arr[ok,k])
# reject outliers vs a robust median, then zero-phase smoothing
def med(x,r):
    return np.array([np.median(x[max(0,i-r):i+r+1]) for i in range(len(x))])
for k in range(3):
    m=med(arr[:,k],6); bad=np.abs(arr[:,k]-m)>(12 if k<2 else 15); arr[bad,k]=m[bad]
def smooth(x,r):
    w=np.hanning(2*r+3)[1:-1]; w/=w.sum(); p=np.pad(x,r,mode='edge'); return np.convolve(p,w,'valid')
arr[:,0]=smooth(arr[:,0],3); arr[:,1]=smooth(arr[:,1],3); arr[:,2]=smooth(arr[:,2],12)
json.dump((arr*scale).round(2).tolist(),open(out,'w'))
sys.stderr.write(f"frames {N}, detected {sum(d is not None for d in det)}\n")
