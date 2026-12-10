# Pass 1: MediaPipe Face Landmarker on Elena (left person), every frame, on a crop that
# follows her face. Input: raw rgb24 1920x1080 on stdin. Output JSON: per frame the
# lower-eyelid and cheek landmarks (x,y in 4K pixels), centred-smoothed (zero lag).
import sys, json, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
model, out = sys.argv[1], sys.argv[2]   # out: prefix when several eyes
W,H=1920,1080; C=480; SC=2.0   # 1920 -> 3840
EYES={'R':([33,7,163,144,145,153,154,155,133],[116,117,118,119,120,121]),
      'L':([263,249,390,373,374,380,381,382,362],[345,346,347,348,349,350])}
which=sys.argv[5] if len(sys.argv)>5 else 'R'
LID=[];CHEEK=[]
for e in which: LID+=EYES[e][0]; CHEEK+=EYES[e][1]
ALL=LID+CHEEK
opt=vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=model),num_faces=1,running_mode=vision.RunningMode.VIDEO,min_face_detection_confidence=0.3,min_tracking_confidence=0.3)
lm=vision.FaceLandmarker.create_from_options(opt)
cx,cy=(float(sys.argv[3]),float(sys.argv[4])) if len(sys.argv)>4 else (658,278)   # face centre in 1920 px (start)
res=[]; k=0; n=W*H*3
while True:
    buf=sys.stdin.buffer.read(n)
    if len(buf)<n: break
    f=np.frombuffer(buf,np.uint8).reshape(H,W,3)
    x0=int(min(max(cx-C//2,0),W-C)); y0=int(min(max(cy-C//2,0),H-C))
    crop=np.ascontiguousarray(f[y0:y0+C,x0:x0+C])
    r=lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=crop),int(k*1000/24))
    if r.face_landmarks:
        L=r.face_landmarks[0]; pts=np.array([[L[i].x*C+x0,L[i].y*C+y0] for i in ALL])
        allp=np.array([[p.x*C+x0,p.y*C+y0] for p in L]); cx,cy=allp.mean(0)
        res.append((pts*SC).tolist())
    else: res.append(None)
    k+=1
N=len(res); arr=np.full((N,len(ALL),2),np.nan)
for i,p in enumerate(res):
    if p: arr[i]=p
idx=np.arange(N)
for j in range(len(ALL)):
    for d in range(2):
        v=arr[:,j,d]; ok=~np.isnan(v)
        if ok.any(): arr[:,j,d]=np.interp(idx,idx[ok],v[ok])
# zero-lag smoothing, but never across an edit cut / jump: split where the raw position jumps
raw=arr.copy(); cen=raw.mean(1); jump=np.linalg.norm(np.diff(cen,axis=0),axis=1)
cuts=[0]+[i+1 for i in np.where(jump>40)[0]]+[N]
w=np.hanning(9)[1:-1]; w/=w.sum()
for a,b in zip(cuts[:-1],cuts[1:]):
    for j in range(len(ALL)):
        for d in range(2):
            arr[a:b,j,d]=np.convolve(np.pad(raw[a:b,j,d],3,mode='edge'),w,'valid')
sys.stderr.write(f"cuts at frames {cuts[1:-1]}\n")
nl=9; nc=6; found=[p is not None for p in res]
for n,e in enumerate(which):
    lid=arr[:,n*nl:(n+1)*nl]; ch=arr[:,len(LID)+n*nc:len(LID)+(n+1)*nc]
    fn=out if len(which)==1 else out.replace('.json',f'_{e}.json')
    json.dump({"lid":lid.round(1).tolist(),"cheek":ch.round(1).tolist(),"found":found},open(fn,'w'))
sys.stderr.write(f"frames {N}, found {sum(p is not None for p in res)}\n")
