import cv2, numpy as np, glob, os, json, torch
torch.set_num_threads(4)
model=torch.jit.load('/tmp/claude-0/s/262371966262/scratchpad/model/big-lama.pt',map_location='cpu').eval()
d='/tmp/claude-0/s/262371966262/scratchpad/'
os.makedirs(d+'out',exist_ok=True)
def vlines(sm, ymax_frac=0.6):
    h,w=sm.shape[:2]; g=cv2.cvtColor(sm,cv2.COLOR_BGR2GRAY)
    e=cv2.Canny(cv2.GaussianBlur(g,(3,3),0),40,120)
    L=cv2.HoughLinesP(e,1,np.pi/1440,50,minLineLength=70,maxLineGap=5)
    out=[]
    for x1,y1,x2,y2 in L.reshape(-1,4).tolist():
        if y2<y1: x1,y1,x2,y2=x2,y2,x1,y1
        dx,dy=x2-x1,y2-y1
        if dy<=0: continue
        a=np.degrees(np.arctan2(dx,dy))
        if abs(a)<7 and (y1+y2)/2<ymax_frac*h: out.append(((x1+x2)/2/w,a,np.hypot(dx,dy)))
    return np.array(out)
def fit(p):
    A=np.c_[np.ones(len(p)),p[:,0]-0.5]; y=p[:,1]; wt=np.sqrt(p[:,2])
    m=np.ones(len(p),bool)
    for _ in range(5):
        c=np.linalg.lstsq(A[m]*wt[m,None],y[m]*wt[m],rcond=None)[0]
        r=np.abs(y-A@c); m=r<max(0.6,2.5*np.median(r[m]))
    return c,m.sum()

def grade(img):
    f=img.astype(np.float32)/255
    # white balance from bright near-neutral pixels (tablecloth)
    lum=f.mean(2); sat=f.max(2)-f.min(2)
    m=(lum>0.6)&(lum<0.97)&(sat<0.15)
    g=f[m].mean(0); gain=g.mean()/g; gain=1+0.7*(gain-1)
    f=f*gain
    # gentle shadow lift + S-curve
    f=np.clip(f,0,1)
    f=f+0.06*(1-f)*np.exp(-f/0.18)
    f=f+0.10*(f-0.5)*(1-np.abs(2*f-1))
    # small vibrance
    l=f.mean(2,keepdims=True); f=l+(f-l)*1.08
    f=np.clip(f,0,1)
    out=(f*255+0.5).astype(np.uint8)
    bl=cv2.GaussianBlur(out,(0,0),2.0)
    return cv2.addWeighted(out,1.35,bl,-0.35,0)
res={}
MAN={'DSC06404.jpg':0.53,'DSC06405.jpg':0.535,'DSC06406.jpg':0.535,'DSC06407.jpg':0.56,'DSC06408.jpg':0.57,'DSC06409.jpg':0.555,'DSC06410.jpg':0.55}
for f in sorted(glob.glob(d+'raw/*.jpg')):
    n=os.path.basename(f); im=cv2.imread(f); H,W=im.shape[:2]
    s=1400/H; sm=cv2.resize(im,None,fx=s,fy=s)
    (a,b),k=fit(vlines(sm))
    st=0.85  # strength of keystone correction
    thL=np.radians(a-b/2*st); thR=np.radians(a+b/2*st); a_r=np.radians(a)
    # src: lines through left/right edges at mid-height, extended to top/bottom
    ym=H/2
    src=np.float32([[0-np.tan(thL)*ym,0],[W-np.tan(thR)*ym,0],[W+np.tan(thR)*ym,H],[0+np.tan(thL)*ym,H]])
    dst=np.float32([[0,0],[W,0],[W,H],[0,H]])
    M=cv2.getPerspectiveTransform(src,dst)
    wp=cv2.warpPerspective(im,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0))
    valid=cv2.warpPerspective(np.full((H,W),255,np.uint8),M,(W,H),flags=cv2.INTER_NEAREST)
    cv2.imwrite(d+'out/warp_'+n,cv2.resize(wp,(600,900)))
    cx=MAN[n]*W
    p=int(round(abs(2*cx-W))); left=cx>W/2
    W2=W+p
    can=np.zeros((H,W2,3),np.uint8); vm=np.zeros((H,W2),np.uint8)
    ox=0 if left else p
    can[:,ox:ox+W]=wp; vm[:,ox:ox+W]=valid
    hole=(vm<128).astype(np.uint8)*255
    hole=cv2.dilate(hole,np.ones((45,45),np.uint8))
    sc=1600/H
    sw,sh=int(W2*sc)//8*8,int(H*sc)//8*8
    si=cv2.resize(can,(sw,sh),interpolation=cv2.INTER_AREA)
    smk=(cv2.resize(hole,(sw,sh),interpolation=cv2.INTER_NEAREST)>0).astype(np.float32)
    t=torch.from_numpy(cv2.cvtColor(si,cv2.COLOR_BGR2RGB)).permute(2,0,1)[None].float()/255
    mk=torch.from_numpy(smk)[None,None]
    with torch.no_grad(): o=model(t*(1-mk),mk)[0].permute(1,2,0).numpy()
    o=cv2.cvtColor((np.clip(o,0,1)*255).astype(np.uint8),cv2.COLOR_RGB2BGR)
    big=cv2.resize(o,(W2,H),interpolation=cv2.INTER_CUBIC)
    # add a little grain to the filled area to match
    alpha=cv2.GaussianBlur(hole.astype(np.float32)/255,(0,0),12)[...,None]
    noise=np.random.normal(0,3,big.shape).astype(np.float32)
    comp=can.astype(np.float32)*(1-alpha)+(big.astype(np.float32)+noise)*alpha
    comp=np.clip(comp,0,255).astype(np.uint8)
    res[n]=dict(a=round(float(a),2),b=round(float(b),2),pad=p,side='L' if left else 'R',size=[W2,H])
    cv2.imwrite(d+'out/'+n,grade(comp),[cv2.IMWRITE_JPEG_QUALITY,95])
    cv2.imwrite(d+'out/mask_'+n,cv2.resize(hole,(W2//8,H//8)))
print(json.dumps(res,indent=0,default=float))
