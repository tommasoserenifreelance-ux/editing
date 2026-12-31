import json,subprocess,os
from concurrent.futures import ThreadPoolExecutor
v7=json.load(open('plan_v7.json'))['segs']
# Belen's treatment clip (not in v7): index 1000
v7=dict(enumerate(v7)); v7[1000]=dict(f='08b44e30403d4beabd2efeea3e8abfcf.MOV',kind='vid',start=21.8)
INJ=1000
inv={o['f']:o for o in json.load(open('inv.json'))}
FPS=25; P=60/70/2; SONG0=55.886-4*P
beat=lambda k:k*P
keep=[0,74,147,2,3,4,5,12,14,16,17,22,23,25,26,31,32,33,34,37,38,41,47,49,52,57,64,67,76,78,79,81,90,93,96,108,110,112,113,114,115,116,118,121,122,126,137,138,140,141,142,143,144,146,24,35,59,11,6,7,18,21,43,50,55,69,53,130,134,119,1]
keep.remove(7)  # tattooed, pierced man: out
belen=[0,74,147]
# Opening: the Spring Fest photo, then Belen, Melissa Satta on the ozone
# bed, and Elena Santarelli, one clip apart; the rest in sent order.
MEL,SANT=137,79
rest=sorted(i for i in keep if i not in belen+[1,MEL,SANT])
order=[1,rest[0],0,rest[1],MEL,rest[2],SANT]+rest[3:]
order.insert(round(len(order)*0.4),INJ); order.insert(round(len(order)*0.62),74); order.append(147)
prio=[0,74,147,INJ,1,52,57,67,108,115,116,138,140,144,143,90,113,126,137,96,112,76,79,22,4,26,64,78,93,122,141,34,32,81,37,38,33,25,23,110,114,146,118,121,134,47,49,2,12,16,41,31,14,17,35,24,59,5,7]
HALF=125; N=len(order); ndbl=HALF-N
dbl=set(prio[:ndbl])
pod={'1411e975':13.5,'347ba431':26,'984dc0fc':10,'9e5acda1':25,'dabebc50':50,'5a7de6c5':0.5,'64594c92':5.6,'88975a85':4,'ac4f7559':2.5,'14af3dce':17,'9eb6d3a3':17}
segs=[];k=4
for i in order:
    s=dict(v7[i]); b=2 if i in dbl else 1
    s['from_']=round(beat(k)*FPS); k+=b; s['beats']=b; segs.append(s)
END=round(beat(k)*FPS)+38
for j,s in enumerate(segs): s['to']=segs[j+1]['from_'] if j+1<len(segs) else END
for j,s in enumerate(segs):
    s['file']=f"{j+1:03d}."+('jpg' if s['kind']=='img' else 'mp4')
    if s['kind']=='vid':
        L=(s['to']-s['from_'])/FPS; o=inv[s['f']]
        if s['f'][:8] not in pod and s['f'][:8] not in ('f3351335','6faa7112','c8393944','08b44e30'):
            s['start']=round(max(0,o['dur']*0.4-L/2),2)
        s['start']=min(s['start'],max(0,o['dur']-L-0.1))
os.system('rm -f /home/user/editing/public/recap2026/[0-9]*.mp4 /home/user/editing/public/recap2026/[0-9]*.jpg')
vf='scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1'
def cut(s):
    out='/home/user/editing/public/recap2026/'+s['file']; L=(s['to']-s['from_'])/FPS+1.0
    if s['kind']=='img': subprocess.run(['ffmpeg','-loglevel','error','-y','-i','raw/'+s['f'],'-vf',vf,'-q:v','3',out],check=True)
    else: subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(s['start']),'-i','raw/'+s['f'],'-t',f'{L:.2f}','-an','-vf',vf+f',fps={FPS}','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',out],check=True)
with ThreadPoolExecutor(8) as ex: list(ex.map(cut,segs))
json.dump(dict(fps=FPS,songEnd=END,counterFrom=0,counterTo=round(beat(4)*FPS),songStart=SONG0,segs=segs),open('/home/user/editing/src/Recap2026/plan.json','w'),indent=0)
print(N,ndbl,END,END/25,[ (j,s['f'][:8]) for j,s in enumerate(segs) if s['f'][:8] in ('f3351335','6faa7112','c8393944','46E11180')])
