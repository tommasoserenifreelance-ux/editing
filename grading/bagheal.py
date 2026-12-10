# Pass 2: erase the under-eye bag line inside a polygon from the MediaPipe landmarks:
# replace the low/mid-frequency luma there with a smooth fill from the surrounding skin,
# keep the fine grain, even the chroma. Input/Output raw bgr24 3840x2160.
import sys, json, numpy as np, cv2
W,H=3840,2160; BOT=1.3; K=1.0; KB=0.38; CHR=0.15; KT=0.2; LS=6.0; EYE=0.22; OC=(0.7,0.12,0.35,0.25);
GROOVE=np.array([[0.30,0.15],[0.26,0.6],[0.384,1.18],[0.144,1.645],[-0.095,2.11],[-0.414,2.475],[-0.75,2.75]]); T=json.load(open(sys.argv[1]))
# optional per-face options, e.g. "groove=0,bot=1.6,oc=0" (defaults = Elena)
OPT=dict(kv.split('=') for kv in sys.argv[2].split(',')) if len(sys.argv)>2 and sys.argv[2] else {}
BOT=float(OPT.get('bot',BOT)); USE_GROOVE=OPT.get('groove','1')!='0'
if OPT.get('groove')=='tear': GROOVE=np.array([[0.0,0.2],[0.2,0.45],[0.38,0.75],[0.5,1.0]])   # inner-corner tear trough, toward the nose
USE_OC=OPT.get('oc','1')!='0'; USE_SKIN=OPT.get('skin','0')!='0'
KB=float(OPT.get('kb',KB)); CHR=float(OPT.get('chr',CHR)); EYE=float(OPT.get('eye',EYE)); LIFT=float(OPT.get('lift',0))
LID=np.array(T["lid"]); CH=np.array(T["cheek"])
# frames where the tracker lost the face (full profile turns): no guessing. Keep full strength across
# gaps of 1-2 frames, fade the retouch out over longer gaps so a patch never sits in the wrong place.
F=np.array(T.get("found",[True]*len(LID)),bool); idx=np.where(F)[0]
D=np.array([np.min(np.abs(idx-i)) for i in range(len(F))]) if len(idx) else np.full(len(F),99)
WGT=np.clip(1-(D-1)/3.0,0,1)
def heal(img,lid,cheek,wgt=1.0):
    # bag polygon: lower lid (pulled 6% down off the lashes) -> cheek row pushed 70% further down
    v=cheek.mean(0)-lid.mean(0)
    top=lid+v*0.12
    bot=cheek[::-1]+v*BOT
    poly=np.vstack([top,bot]).astype(np.int32)
    # groove marked by the client: from the inner eye corner diagonally down onto the cheek,
    # in the landmark frame (u = eye width, v = lid->cheek), so it moves with the face
    u=lid[-1]-lid[0]; gr=lid[-1]+GROOVE[:,:1]*u+GROOVE[:,1:]*v
    bw=max(6,int(np.linalg.norm(v)*0.45))
    x,y,w,h=cv2.boundingRect(np.vstack([poly,gr.astype(np.int32)])); pad=int(max(w,h)*0.6)
    x0,y0,x1,y1=max(0,x-pad),max(0,y-pad),min(W,x+w+pad),min(H,y+h+pad)
    roi=img[y0:y1,x0:x1]; m=np.zeros(roi.shape[:2],np.float32)
    cv2.fillPoly(m,[poly-[x0,y0]],1.0); 
    if USE_GROOVE: cv2.polylines(m,[(gr-[x0,y0]).astype(np.int32)],False,1.0,2*bw,cv2.LINE_AA)
    feather=max(4,int(np.linalg.norm(v)*0.35))
    m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(feather+1,feather+1)))  # full strength up to the drawn edge
    m=cv2.GaussianBlur(m,(0,0),feather)
    # never touch the eye / lashes: everything above the lower-lid line is excluded
    eye=np.zeros_like(m); ep=np.vstack([lid+v*EYE,(lid-v*2.0)[::-1]])-[x0,y0]
    cv2.fillPoly(eye,[ep.astype(np.int32)],1.0); eye=cv2.dilate(eye,np.ones((3,3),np.uint8)); eye=cv2.GaussianBlur(eye,(0,0),2.5)
    # small dark shadow at the outer eye corner (the landmarks stop short of the real corner)
    oc=lid[0]-OC[0]*u+OC[1]*v-[x0,y0]; ax=(int(np.linalg.norm(u)*OC[2]),int(np.linalg.norm(v)*OC[3]))
    ang=float(np.degrees(np.arctan2(u[1],u[0])))
    cm=np.zeros_like(m); cv2.ellipse(cm,(int(oc[0]),int(oc[1])),ax,ang,0,360,1.0,-1); cm=cv2.GaussianBlur(cm,(0,0),max(2,ax[1]*0.4))
    m=(np.maximum(m,cm) if USE_OC else m)*(1-eye)*wgt
    if USE_SKIN:   # stay on skin: never pull in the lavender wall at the face silhouette
        hh=cv2.cvtColor(roi,cv2.COLOR_BGR2HSV); Hh=hh[...,0].astype(np.float32); Sh=hh[...,1].astype(np.float32)
        Vh=hh[...,2].astype(np.float32); sk=1-((Hh>105)&(Hh<160)&(Vh>175)&(Sh<60)).astype(np.float32)   # only the bright lavender wall is excluded (dark circles are kept)
        sk=cv2.erode(sk,np.ones((5,5),np.uint8)); m=m*cv2.GaussianBlur(sk,(0,0),3)
    ycc=cv2.cvtColor(roi,cv2.COLOR_BGR2YCrCb).astype(np.float32); Y=ycc[...,0]
    # smooth fill: large blur of the surrounding skin (excluding the darkest pixels = the line)
    s=max(6,np.linalg.norm(v)*0.6)
    # large-scale skin shading, computed WITHOUT the eye/lashes (they would darken it right under the lid)
    ew=np.zeros_like(m); ep2=np.vstack([lid+v*(EYE+0.1),(lid-v*2.0)[::-1]])-[x0,y0]
    cv2.fillPoly(ew,[ep2.astype(np.int32)],1.0); wt=1-cv2.GaussianBlur(ew,(0,0),1.5)
    nb=lambda X,sg: cv2.GaussianBlur(X*wt,(0,0),sg)/np.maximum(cv2.GaussianBlur(wt,(0,0),sg),1e-3)
    base=nb(Y,s)
    low=cv2.GaussianBlur(Y,(0,0),1.5)               # everything except the fine grain
    # two bands, so it stays natural: thin lines / grooves (fine band) go away completely,
    # the broad shading (cheek volume) is only softened, and the skin grain is kept untouched
    mid=nb(Y,LS)
    # only the DARK fine detail (the line / groove) is removed; lighter fine detail = skin texture is kept
    d=low-mid
    filled=Y-np.minimum(d,0)*K-np.maximum(d,0)*KT-(mid-base)*KB
    if LIFT:   # dark circles: bring the under-eye up to the brightness of the cheek around it
        filled=filled+np.clip(cv2.GaussianBlur(Y,(0,0),s*2.5)-base,0,None)*LIFT
    Y2=Y*(1-m)+filled*m
    for ch in (1,2):
        C=ycc[...,ch]; cb=nb(C,s); ycc[...,ch]=C+(cb-C)*CHR*m   # 0 = keep the natural colour variation (redness, discolouration)
    ycc[...,0]=Y2; img[y0:y1,x0:x1]=cv2.cvtColor(np.clip(ycc,0,255).astype(np.uint8),cv2.COLOR_YCrCb2BGR); return img
n=W*H*3; k=0
while True:
    buf=sys.stdin.buffer.read(n)
    if len(buf)<n: break
    f=np.frombuffer(buf,np.uint8).reshape(H,W,3).copy()
    i=min(k,len(LID)-1)
    if WGT[i]>0 and not np.isnan(LID[i]).any(): f=heal(f,LID[i],CH[i],WGT[i])
    sys.stdout.buffer.write(f.tobytes()); k+=1
sys.stderr.write(f"healed {k} frames\n")
