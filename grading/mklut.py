# Build a 3D LUT that pulls skin tones toward the reference look:
# pinker hue (~13 deg), much lower saturation, lightness kept, slight lift.
import sys, numpy as np, colorsys
N=33; out=sys.argv[1]
satk=float(sys.argv[2]) if len(sys.argv)>2 else 0.55
gsat=float(sys.argv[3]) if len(sys.argv)>3 else 1.0
huek=float(sys.argv[4]) if len(sys.argv)>4 else 0.7
ysat=float(sys.argv[5]) if len(sys.argv)>5 else 1.0  # saturation kept in the yellow band (hair, wood)
lines=[f"LUT_3D_SIZE {N}"]
for b in range(N):
  for g in range(N):
    for r in range(N):
      R,G,B=r/(N-1),g/(N-1),b/(N-1)
      h,l,s=colorsys.rgb_to_hls(R,G,B); hd=h*360
      # skin weight: hue 0..45 (and 350..360), smooth falloff, needs some saturation
      d=min(abs(hd-20),abs(hd-380))
      w=max(0.0,1-max(0,d-12)/18)*min(1,s/0.15)
      if w>0:
        hn=hd-w*huek*(hd-12 if hd<200 else hd-372)
        sn=s*(1-w*(1-satk))
        h=(hn%360)/360; s=sn
      # yellow band (~30-65 deg): pull saturation down and nudge toward warm-neutral
      hy=h*360
      wy=max(0.0,1-abs(hy-45)/22)*min(1,s/0.1)
      if wy>0:
        s*=1-wy*(1-ysat)
        h=((hy-wy*8)%360)/360
      s*=gsat                      # global saturation
      l=min(1,l**0.95)             # a touch brighter
      R,G,B=colorsys.hls_to_rgb(h,l,s)
      lines.append(f"{R:.5f} {G:.5f} {B:.5f}")
open(out,'w').write("\n".join(lines)+"\n")
