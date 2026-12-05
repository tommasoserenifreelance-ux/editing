# Compose a two-person reel cover from cut-out shoot photos: python gai_cover_compose.py <json jobs>
from rembg import remove,new_session
from PIL import Image
import numpy as np, os, sys, json
D='/tmp/claude-0/-workspace-editing/6e8abd14-fe93-5a4e-8d45-1a6776c64f1c/scratchpad/shoot/'
C='/tmp/claude-0/-workspace-editing/6e8abd14-fe93-5a4e-8d45-1a6776c64f1c/scratchpad/shoot_cut/'; os.makedirs(C,exist_ok=True)
s=None
W,H=1080,1920
def cut(f):
    global s
    p=C+f.replace('.jpg','.png')
    if not os.path.exists(p):
        s=s or new_session('isnet-general-use')
        im=Image.open(D+f).convert('RGB'); im.thumbnail((1200,1800)); remove(im,session=s).save(p)
    return Image.open(p)
def backdrop(f):
    a=np.asarray(Image.open(D+f).convert('RGB').resize((W,H))).astype(float)
    top=a[:80,:80].reshape(-1,3).mean(0); mid=a[int(H*.3):int(H*.35),:50].reshape(-1,3).mean(0)
    y=np.linspace(0,1,H)[:,None]
    col=np.where(y<0.32, top+(mid-top)*(y/0.32), mid*(1-0.5*(y-0.32)/0.68))
    x=np.linspace(-1,1,W)[None,:,None]
    return Image.fromarray((col[:,None,:]*(1-0.16*x**2)).clip(0,255).astype(np.uint8)).convert('RGBA')
def fade_bottom(im,start=0.8):
    a=np.asarray(im).copy();h=a.shape[0];y0=int(h*start)
    r=np.clip((np.arange(h)-y0)/(h-y0),0,1)[:,None];a[...,3]=(a[...,3]*(1-r)).astype(np.uint8);return Image.fromarray(a)
def compose(out,fa,fb,ha,hb,xa,ya,xb,yb,front,fade=0.8):
    c=backdrop(fa)
    A=cut(fa);B=cut(fb)
    if fade<1: A=fade_bottom(A,fade);B=fade_bottom(B,fade)  # fade=1: bodies stand on the bottom edge
    A=A.resize((round(A.width*ha/A.height),ha),Image.LANCZOS);B=B.resize((round(B.width*hb/B.height),hb),Image.LANCZOS)
    order=[(B,xb,yb),(A,xa,ya)] if front=='a' else [(A,xa,ya),(B,xb,yb)]
    for im,x,y in order: c.alpha_composite(im,(int(x-im.width/2),int(y)))
    c.convert('RGB').save('public/gai/cover/'+out,quality=93)
for job in json.loads(sys.argv[1]): compose(**job)
sh=Image.new('RGB',(720,640))
for i,j in enumerate(json.loads(sys.argv[1])):
    im=Image.open('public/gai/cover/'+j['out']).resize((360,640));sh.paste(im,(i*360,0))
sh.save('/tmp/claude-0/-workspace-editing/6e8abd14-fe93-5a4e-8d45-1a6776c64f1c/scratchpad/sheets/mix.jpg')
