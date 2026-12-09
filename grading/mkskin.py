# Skin-only correction LUT (applied on top of the DaVinci grade):
# pulls face tones out of yellow toward a natural rosy flesh tone and lifts
# them slightly. Hair (hue >= ~31 deg) and everything else is left untouched.
import sys, colorsys
out=sys.argv[1]; target=float(sys.argv[2]); k=float(sys.argv[3]); satk=float(sys.argv[4]); lift=float(sys.argv[5])
N=33; lines=[f"LUT_3D_SIZE {N}"]
for b in range(N):
  for g in range(N):
    for r in range(N):
      R,G,B=r/(N-1),g/(N-1),b/(N-1)
      h,l,s=colorsys.rgb_to_hls(R,G,B); hd=h*360
      if hd>300: hd-=360
      # full weight 2..26 deg, fades out by 31 deg (blonde hair sits at 33-36)
      wh=1.0 if 2<=hd<=26 else max(0.0,1-(hd-26)/5) if hd>26 else max(0.0,1-(2-hd)/8)
      ws=min(1,max(0,(s-0.12)/0.12))            # needs some colour (not greys/whites)
      wl=min(1,max(0,(l-0.15)/0.15))*min(1,max(0,(0.92-l)/0.08))
      w=wh*ws*wl
      if w>0:
        hd=hd-w*k*(hd-target)
        s=s*(1-w*(1-satk))
        l=min(1,l*(1+w*lift))
      R,G,B=colorsys.hls_to_rgb((hd%360)/360,l,s)
      lines.append(f"{R:.5f} {G:.5f} {B:.5f}")
open(out,'w').write("\n".join(lines)+"\n")
