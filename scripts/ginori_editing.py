import cv2, numpy as np, os, sys, json, torch
from PIL import Image
torch.set_num_threads(4)
S='/tmp/claude-0/s/262371966262/scratchpad/'
IN=S+'all/'; OUT=S+'final/'; os.makedirs(OUT,exist_ok=True)
_model=None
def lama():
    global _model
    if _model is None: _model=torch.jit.load(S+'model/big-lama.pt',map_location='cpu').eval()
    return _model
fd=cv2.FaceDetectorYN.create(S+'model/yunet.onnx','',(320,320),0.8)

# ---------- color helpers (float32 sRGB 0..1, BGR) ----------
def to_lin(x): return np.where(x<=0.04045,x/12.92,((x+0.055)/1.055)**2.4)
def to_srgb(x): x=np.clip(x,0,1); return np.where(x<=0.0031308,x*12.92,1.055*x**(1/2.4)-0.055)
def lab_of(f): return cv2.cvtColor(f,cv2.COLOR_BGR2LAB)
def bgr_of(l): return np.clip(cv2.cvtColor(l,cv2.COLOR_LAB2BGR),0,1)
def smooth(x,a,b):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

def faces(img8):
    s=1500/max(img8.shape[:2]); sm=cv2.resize(img8,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    fd.setInputSize((sm.shape[1],sm.shape[0])); _,ff=fd.detect(sm)
    if ff is None: return []
    return [tuple(v/s for v in r[:4]) for r in ff if r[2]*1>25 and r[-1]>0.85]

def neutral_ab(lab):
    L,a,b=lab[...,0],lab[...,1],lab[...,2]
    m=(L>35)&(L<92)&(np.hypot(a,b)<12)
    if m.sum()<2000: return None
    return float(a[m].mean()),float(b[m].mean())

def skin_stats(lab,fcs):
    v=[]
    for x,y,w,h in fcs:
        r=lab[int(y+.45*h):int(y+.75*h),int(x+.2*w):int(x+.8*w)].reshape(-1,3)
        r=r[(r[:,0]>25)&(r[:,0]<92)]
        if len(r)>50: v.append(np.median(r,0))
    if not v: return None
    v=np.mean(v,0); return float(v[0]),float(np.degrees(np.arctan2(v[2],v[1]))),float(np.hypot(v[1],v[2]))

def grade(img8, P, fcs):
    f=img8.astype(np.float32)/255
    # exposure in linear light
    ev=P.get('ev',0.0)
    if ev: f=to_srgb(to_lin(f)*2**ev).astype(np.float32)
    lab=lab_of(f); L,a,b=lab[...,0],lab[...,1],lab[...,2]
    # white balance shift (protect deep shadows)
    da,db=P.get('da',0.0),P.get('db',0.0)
    w=smooth(L,5,35)
    a+=da*w; b+=db*w
    # shadow cleanup / evening on white surfaces (plates)
    if P.get('plate'):
        ch=np.hypot(a,b); cl=((ch<14)&(L>30)).astype(np.float32)
        sig=max(L.shape)/60
        num=cv2.GaussianBlur(L*cl,(0,0),sig); den=cv2.GaussianBlur(cl,(0,0),sig)+1e-4
        illum=num/den
        tgt=np.percentile(L[cl>0],75)
        lift=np.clip(tgt-illum,0,40)*P['plate']*smooth(den,0.15,0.5)
        L+=lift*(L/np.maximum(illum,1))
        # neutralise warm/muddy shadow cast on the white cloth
        hl=(cl>0)&(L>np.percentile(L[cl>0],60))
        ra,rb=a[hl].mean(),b[hl].mean()
        sh=smooth(tgt-illum,2,15)*cl
        a+= (ra-a)*0.6*sh; b+=(rb-b)*0.6*sh
    # tone curve on L
    c=P.get('contrast',0.0)
    if c:
        t=(L-50)/50; L+= c*50*t*(1-t*t)*0.5
    lift=P.get('lift',0.0)
    if lift: L+= lift*(1-smooth(L,0,30))
    sh=P.get('shoulder',85.0); top=P.get('white',97.5)
    over=L>sh
    if over.any():
        x=(L[over]-sh)/(100-sh); L[over]=sh+(top-sh)*np.tanh(x*1.25)/np.tanh(1.25)
    # skin correction around faces
    if fcs and (P.get('skin_rot') or P.get('skin_chroma')):
        m=np.zeros(L.shape,np.float32)
        for x,y,w_,h in fcs:
            cx,cy=x+w_/2,y+h*0.6
            cv2.ellipse(m,(int(cx),int(cy)),(int(w_*1.1),int(h*1.6)),0,0,360,1,-1)
        m=cv2.GaussianBlur(m,(0,0),max(fcs[0][2],20)*0.25)
        hue=np.degrees(np.arctan2(b,a)); chr_=np.hypot(a,b)
        sk=m*smooth(chr_,4,10)*(1-smooth(chr_,50,65))*smooth(hue,5,20)*(1-smooth(hue,75,90))*smooth(L,15,30)
        hue2=hue+P.get('skin_rot',0.0)*sk
        chr2=chr_*(1+(P.get('skin_chroma',1.0)-1)*sk)
        a[:]=chr2*np.cos(np.radians(hue2)); b[:]=chr2*np.sin(np.radians(hue2))
    # vibrance
    vib=P.get('vib',0.06)
    if vib:
        chr_=np.hypot(a,b); g=1+vib*(1-smooth(chr_,10,45))
        a*=g; b*=g
    out=bgr_of(np.dstack([L,a,b]).astype(np.float32))
    # output sharpening on luminance
    am=P.get('sharp',0.35)
    if am:
        bl=cv2.GaussianBlur(out,(0,0),1.1); out=np.clip(out+am*(out-bl),0,1)
    return (out*255+0.5).astype(np.uint8)

# ---------- geometry ----------
def warp(im,a,b,st=0.85):
    H,W=im.shape[:2]
    thL=np.radians(a-b/2*st); thR=np.radians(a+b/2*st); ym=H/2
    src=np.float32([[0-np.tan(thL)*ym,0],[W-np.tan(thR)*ym,0],[W+np.tan(thR)*ym,H],[0+np.tan(thL)*ym,H]])
    dst=np.float32([[0,0],[W,0],[W,H],[0,H]])
    M=cv2.getPerspectiveTransform(src,dst)
    wp=cv2.warpPerspective(im,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
    valid=cv2.warpPerspective(np.full((H,W),255,np.uint8),M,(W,H),flags=cv2.INTER_LINEAR)
    return wp,valid

def run_lama(img,mask):
    h,w=img.shape[:2]; h8,w8=h//8*8,w//8*8
    im=cv2.resize(img,(w8,h8),interpolation=cv2.INTER_AREA); mk=cv2.resize(mask,(w8,h8),interpolation=cv2.INTER_NEAREST)
    t=torch.from_numpy(cv2.cvtColor(im,cv2.COLOR_BGR2RGB)).permute(2,0,1)[None].float()/255
    m=torch.from_numpy((mk>0).astype(np.float32))[None,None]
    with torch.no_grad(): o=lama()(t*(1-m),m)[0].permute(1,2,0).numpy()
    o=cv2.cvtColor((np.clip(o,0,1)*255).astype(np.uint8),cv2.COLOR_RGB2BGR)
    return cv2.resize(o,(w,h),interpolation=cv2.INTER_CUBIC)

def fill(img,hole,maxside=1100,whole=False):
    hole=cv2.dilate(hole,np.ones((25,25),np.uint8))
    out=img.copy(); H,W=hole.shape
    if whole: comps=[(0,0,W,H)]
    else:
        n,lab,st,_=cv2.connectedComponentsWithStats((hole>0).astype(np.uint8))
        comps=[]
        for i in range(1,n):
            x,y,w,h,ar=st[i]
            if ar<30: continue
            mg=int(max(w,h)*0.8)+60
            comps.append((max(0,x-mg),max(0,y-mg),min(W,x+w+mg),min(H,y+h+mg)))
    for x0,y0,x1,y1 in comps:
        crop=out[y0:y1,x0:x1]; hm=hole[y0:y1,x0:x1]
        s=min(1.0,maxside/max(crop.shape[:2]))
        sc=cv2.resize(crop,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); sm=cv2.resize(hm,(sc.shape[1],sc.shape[0]),interpolation=cv2.INTER_NEAREST)
        r=run_lama(sc,sm); r=cv2.resize(r,(crop.shape[1],crop.shape[0]),interpolation=cv2.INTER_CUBIC)
        al=cv2.GaussianBlur(hm.astype(np.float32)/255,(0,0),8)[...,None]
        noise=np.random.normal(0,2.0,r.shape).astype(np.float32)
        out[y0:y1,x0:x1]=np.clip(crop*(1-al)+(r+noise)*al,0,255).astype(np.uint8)
    return out

def save(path,arr,src):
    o=Image.open(src); ex=o.getexif()
    if 0x0112 in ex: ex[0x0112]=1
    Image.fromarray(cv2.cvtColor(arr,cv2.COLOR_BGR2RGB)).save(path,quality=95,subsampling=0,exif=ex.tobytes(),icc_profile=o.info.get('icc_profile'))

def process(name,P):
    src=IN+name; im=cv2.imread(src)
    H,W=im.shape[:2]
    if 'geo' in P:
        a,b=P['geo']; wp,valid=warp(im,a,b)
        if 'center' in P:
            cx=P['center']*W; p=int(round(abs(2*cx-W))); right=cx>W/2
            can=np.zeros((H,W+p,3),np.uint8); vm=np.zeros((H,W+p),np.uint8); ox=0 if right else p
            can[:,ox:ox+W]=wp; vm[:,ox:ox+W]=valid; wp,valid=can,vm
            hole=((vm<250)*255).astype(np.uint8)
            # big side extension: whole-image context at low res, like before
            hole2=cv2.dilate(hole,np.ones((45,45),np.uint8))
            sc=1600/H; sw,sh=int(wp.shape[1]*sc)//8*8,int(H*sc)//8*8
            r=run_lama(cv2.resize(wp,(sw,sh),interpolation=cv2.INTER_AREA),cv2.resize(hole2,(sw,sh),interpolation=cv2.INTER_NEAREST))
            r=cv2.resize(r,(wp.shape[1],H),interpolation=cv2.INTER_CUBIC)
            al=cv2.GaussianBlur(hole2.astype(np.float32)/255,(0,0),12)[...,None]
            wp=np.clip(wp*(1-al)+(r+np.random.normal(0,2.5,r.shape))*al,0,255).astype(np.uint8)
        else:
            hole=((valid<250)*255).astype(np.uint8)
            if hole.any(): wp=fill(wp,hole)
        im=wp
    fcs=faces(im)
    out=grade(im,P,fcs)
    save(OUT+name,out,src)
    return out

if __name__=='__main__':
    params=json.load(open(sys.argv[1]))
    names=sys.argv[2:] or sorted(params)
    for n in names:
        process(n,params[n]); print('done',n,flush=True)
