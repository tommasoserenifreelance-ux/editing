# Pass 2: erase the under-eye bag line inside a polygon from the MediaPipe landmarks:
# replace the low/mid-frequency luma there with a smooth fill from the surrounding skin,
# keep the fine grain, even the chroma. Input/Output raw bgr24 3840x2160.
import sys, json, numpy as np, cv2
W,H=3840,2160; T=json.load(open(sys.argv[1])); LID=np.array(T["lid"]); CH=np.array(T["cheek"])
def heal(img,lid,cheek):
    # bag polygon: lower lid (pulled 6% down off the lashes) -> cheek row pushed 70% further down
    v=cheek.mean(0)-lid.mean(0)
    top=lid+v*0.12
    bot=cheek[::-1]+v*1.5
    poly=np.vstack([top,bot]).astype(np.int32)
    x,y,w,h=cv2.boundingRect(poly); pad=int(max(w,h)*0.6)
    x0,y0,x1,y1=max(0,x-pad),max(0,y-pad),min(W,x+w+pad),min(H,y+h+pad)
    roi=img[y0:y1,x0:x1]; m=np.zeros(roi.shape[:2],np.float32)
    cv2.fillPoly(m,[poly-[x0,y0]],1.0); feather=max(4,int(np.linalg.norm(v)*0.35)); m=cv2.GaussianBlur(m,(0,0),feather)
    ycc=cv2.cvtColor(roi,cv2.COLOR_BGR2YCrCb).astype(np.float32); Y=ycc[...,0]
    # smooth fill: large blur of the surrounding skin (excluding the darkest pixels = the line)
    s=max(6,np.linalg.norm(v)*0.6)
    base=cv2.GaussianBlur(Y,(0,0),s)
    ring=cv2.GaussianBlur(Y,(0,0),s*0.15)
    lift=np.clip(base-ring,0,None)                 # where the line is darker than its surroundings
    grain=Y-cv2.GaussianBlur(Y,(0,0),1.2)           # keep fine skin texture / noise
    filled=np.maximum(ring+lift*1.0,ring)
    filled=cv2.GaussianBlur(filled,(0,0),s*0.2)+grain
    Y2=Y*(1-m)+filled*m
    for ch in (1,2):
        C=ycc[...,ch]; cb=cv2.GaussianBlur(C,(0,0),s); ycc[...,ch]=C+(cb-C)*0.7*m
    ycc[...,0]=Y2; img[y0:y1,x0:x1]=cv2.cvtColor(np.clip(ycc,0,255).astype(np.uint8),cv2.COLOR_YCrCb2BGR); return img
n=W*H*3; k=0
while True:
    buf=sys.stdin.buffer.read(n)
    if len(buf)<n: break
    f=np.frombuffer(buf,np.uint8).reshape(H,W,3).copy()
    i=min(k,len(LID)-1)
    if not np.isnan(LID[i]).any(): f=heal(f,LID[i],CH[i])
    sys.stdout.buffer.write(f.tobytes()); k+=1
sys.stderr.write(f"healed {k} frames\n")
