# Make the two neon signs (Zymerex "Z" cyan, Santa Longevity pink) pop: hue-keyed inside fixed ROIs
# (static camera), saturation + a soft glow. Skin / hair / wall are outside the hue windows.
import numpy as np, cv2
ROIS=[  # x0,y0,x1,y1 (4K), hue window (OpenCV 0-180), min sat, sat gain, glow
    dict(r=(560,60,1200,900),  h=(84,114), s=45, gain=1.9, glow=0.55),
    dict(r=(2760,260,3440,1000),h=(148,176),s=22, gain=2.1, glow=0.55),
]
def ramp(x,a,b): return np.clip((x-a)/(b-a),0,1)
def neon(img):
    for R in ROIS:
        x0,y0,x1,y1=R['r']; roi=img[y0:y1,x0:x1]
        hsv=cv2.cvtColor(roi,cv2.COLOR_BGR2HSV).astype(np.float32); H,S,V=hsv[...,0],hsv[...,1],hsv[...,2]
        lo,hi=R['h']; hk=ramp(H,lo-4,lo+2)*(1-ramp(H,hi-2,hi+4))
        k=hk*ramp(S,R['s'],R['s']+25)*ramp(V,120,170)
        k=cv2.GaussianBlur(k,(0,0),1.5)
        # soft edge of the ROI so nothing ever shows a box
        e=np.zeros(k.shape,np.float32); e[20:-20,20:-20]=1; e=cv2.GaussianBlur(e,(0,0),12); k*=e
        hsv[...,1]=np.clip(S*(1+(R['gain']-1)*k),0,255)
        out=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
        # glow: the saturated tube colour, blurred, screened on top
        col=out*k[...,None]
        g=cv2.GaussianBlur(col,(0,0),10)*0.6+cv2.GaussianBlur(col,(0,0),28)*0.4
        out=255-(255-out)*(1-np.clip(g*R['glow'],0,255)/255)
        img[y0:y1,x0:x1]=np.clip(out,0,255).astype(np.uint8)
    return img
if __name__=='__main__':
    import sys
    W,H=3840,2160; n=W*H*3
    while True:
        b=sys.stdin.buffer.read(n)
        if len(b)<n: break
        sys.stdout.buffer.write(neon(np.frombuffer(b,np.uint8).reshape(H,W,3).copy()).tobytes())
