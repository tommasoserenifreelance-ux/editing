# Retouch only the under-eye bag / fold below Elena's eye (left person), tracked per frame.
import numpy as np, cv2
# bag area relative to the detected face box (centre cx,cy; size sz)
OX,OY,AX,AY,ANG=-0.08,0.13,0.18,0.11,30
# plus the strip right under the lower eyelid (tear trough)
UX,UY,UAX,UAY,UANG=0.0,0.015,0.10,0.032,8
def bag_mask(shape,cx,cy,sz,x0,y0):
    m=np.zeros(shape,np.float32)
    cv2.ellipse(m,(int(cx+OX*sz-x0),int(cy+OY*sz-y0)),(int(AX*sz),int(AY*sz)),ANG,0,360,1.0,-1)
    cv2.ellipse(m,(int(cx+UX*sz-x0),int(cy+UY*sz-y0)),(int(UAX*sz),int(UAY*sz)),UANG,0,360,1.0,-1)
    return cv2.GaussianBlur(m,(0,0),sz*0.03)
def fix_bag(img,cx,cy,sz,strength=1.6):
    H,W=img.shape[:2]; r=int(sz*0.45)
    x0,x1=max(0,int(cx+OX*sz-r)),min(W,int(cx+OX*sz+r)); y0,y1=max(0,int(cy+OY*sz-r)),min(H,int(cy+OY*sz+r))
    if x1<=x0 or y1<=y0: return img
    ycc=cv2.cvtColor(img[y0:y1,x0:x1],cv2.COLOR_BGR2YCrCb).astype(np.float32); Y=ycc[...,0]; Cr=ycc[...,1]; Cb=ycc[...,2]
    sk=np.clip((Cr-133)/8,0,1)*np.clip((122-Cb)/8,0,1)*np.clip((Y-60)/25,0,1)
    m=bag_mask(Y.shape,cx,cy,sz,x0,y0)*cv2.GaussianBlur(sk,(0,0),sz*0.006)
    out=Y.copy()
    for sb,sm,st in ((sz*0.08,sz*0.015,0.9),(sz*0.035,sz*0.005,1.0)):
        ws=cv2.GaussianBlur(m,(0,0),sb)+1e-4; big=cv2.GaussianBlur(out*m,(0,0),sb)/ws
        ms=cv2.GaussianBlur(m,(0,0),sm)+1e-4; mid=cv2.GaussianBlur(out*m,(0,0),sm)/ms
        out=out+st*strength*np.clip(big-mid,0,None)*m
    for ch in (1,2):
        C=ycc[...,ch]; ws=cv2.GaussianBlur(m,(0,0),sz*0.06)+1e-4; cb=cv2.GaussianBlur(C*m,(0,0),sz*0.06)/ws
        ycc[...,ch]=C+(cb-C)*0.6*m
    ys=cv2.bilateralFilter(out,0,6,max(3,sz*0.01)); out=out+(ys-out)*0.75*m
    ycc[...,0]=out; img[y0:y1,x0:x1]=cv2.cvtColor(np.clip(ycc,0,255).astype(np.uint8),cv2.COLOR_YCrCb2BGR); return img
