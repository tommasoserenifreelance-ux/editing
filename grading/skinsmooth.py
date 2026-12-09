# Even out blotchy skin tone on detected faces (not lighting): lifts local dark
# patches and evens redness inside the skin, keeps eyes/brows/lips/hair.
import numpy as np, cv2
def even_face(img, cx, cy, sz, strength=0.7, smooth=0.35):
    H,W=img.shape[:2]
    ax,ay=int(sz*0.55),int(sz*0.8); cyo=cy+sz*0.12; pad=int(sz*0.3)
    x0,x1=max(0,int(cx-ax-pad)),min(W,int(cx+ax+pad)); y0,y1=max(0,int(cyo-ay-pad)),min(H,int(cyo+ay+pad))
    if x1<=x0 or y1<=y0: return img
    roi=img[y0:y1,x0:x1]
    ycc=cv2.cvtColor(roi,cv2.COLOR_BGR2YCrCb).astype(np.float32)
    Y,Cr,Cb=ycc[...,0],ycc[...,1],ycc[...,2]
    # skin mask: skin chroma, not too dark (excludes brows, lashes, nostrils), not lips (very red)
    sk=np.clip((Cr-133)/8,0,1)*np.clip((122-Cb)/8,0,1)*np.clip((Y-70)/25,0,1)*np.clip((175-Cr)/8,0,1)
    m=np.zeros(Y.shape,np.float32); cv2.ellipse(m,(int(cx-x0),int(cyo-y0)),(ax,ay),0,0,360,1.0,-1)
    m=cv2.GaussianBlur(m,(0,0),sz*0.08)
    sk=cv2.GaussianBlur(sk,(0,0),sz*0.01)*m
    s_big=sz*0.10; s_mid=sz*0.02
    # tone: compare local mean (mid) to broad mean (big) and lift the dark blotches
    wsum=cv2.GaussianBlur(sk,(0,0),s_big)+1e-4
    big=cv2.GaussianBlur(Y*sk,(0,0),s_big)/wsum
    msum=cv2.GaussianBlur(sk,(0,0),s_mid)+1e-4
    mid=cv2.GaussianBlur(Y*sk,(0,0),s_mid)/msum
    lift=np.clip(big-mid,0,None)              # only brighten darker patches
    Yn=Y+strength*lift*sk
    # even redness/yellow patches (chroma toward the broad mean)
    for ch in (1,2):
        C=ycc[...,ch]
        cb=cv2.GaussianBlur(C*sk,(0,0),s_big)/wsum
        ycc[...,ch]=C+(cb-C)*strength*0.6*sk
    # light edge-preserving smoothing of texture
    ys=cv2.bilateralFilter(Yn,0,6,max(3,sz*0.012))
    Yn=Yn+(ys-Yn)*smooth*sk
    ycc[...,0]=Yn
    img[y0:y1,x0:x1]=cv2.cvtColor(np.clip(ycc,0,255).astype(np.uint8),cv2.COLOR_YCrCb2BGR)
    return img
if __name__=='__main__':
    import sys
    img=cv2.imread(sys.argv[1]); cx,cy,sz=map(float,sys.argv[3:6])
    cv2.imwrite(sys.argv[2],even_face(img,cx,cy,sz))

def even_face_strong(img, cx, cy, sz):
    """Stronger pass: broad blotches plus thin creases/lines (e.g. a cheek fold), for a fully even cheek."""
    H,W=img.shape[:2]; ax,ay=int(sz*0.55),int(sz*0.8); cyo=cy+sz*0.12; pad=int(sz*0.3)
    x0,x1=max(0,int(cx-ax-pad)),min(W,int(cx+ax+pad)); y0,y1=max(0,int(cyo-ay-pad)),min(H,int(cyo+ay+pad))
    if x1<=x0 or y1<=y0: return img
    roi=img[y0:y1,x0:x1]; ycc=cv2.cvtColor(roi,cv2.COLOR_BGR2YCrCb).astype(np.float32); Y,Cr,Cb=ycc[...,0],ycc[...,1],ycc[...,2]
    sk=np.clip((Cr-133)/8,0,1)*np.clip((122-Cb)/8,0,1)*np.clip((Y-70)/25,0,1)*np.clip((175-Cr)/8,0,1)
    m=np.zeros(Y.shape,np.float32); cv2.ellipse(m,(int(cx-x0),int(cyo-y0)),(ax,ay),0,0,360,1.0,-1); m=cv2.GaussianBlur(m,(0,0),sz*0.08)
    sk=cv2.GaussianBlur(sk,(0,0),sz*0.008)*m
    out=Y.copy()
    for sb,sm,st in ((sz*0.10,sz*0.02,0.8),(sz*0.04,sz*0.006,1.0)):
        ws=cv2.GaussianBlur(sk,(0,0),sb)+1e-4; big=cv2.GaussianBlur(out*sk,(0,0),sb)/ws
        ms=cv2.GaussianBlur(sk,(0,0),sm)+1e-4; mid=cv2.GaussianBlur(out*sk,(0,0),sm)/ms
        out=out+st*np.clip(big-mid,0,None)*sk
    for ch in (1,2):
        C=ycc[...,ch]; ws=cv2.GaussianBlur(sk,(0,0),sz*0.08)+1e-4; cb=cv2.GaussianBlur(C*sk,(0,0),sz*0.08)/ws
        ycc[...,ch]=C+(cb-C)*0.5*sk
    ys=cv2.bilateralFilter(out,0,6,max(3,sz*0.012)); out=out+(ys-out)*0.4*sk
    ycc[...,0]=out; img[y0:y1,x0:x1]=cv2.cvtColor(np.clip(ycc,0,255).astype(np.uint8),cv2.COLOR_YCrCb2BGR); return img
