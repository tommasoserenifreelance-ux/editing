#!/bin/bash
cd /tmp/claude-0/s/347809757208/scratchpad


V=Zymerex-FAQ1-Santarelli-4K-broadcast-safe.mp4
A="oc=0,skin=1,kb=0.9,eye=0.18,lift=0.8"
ffmpeg -v error -i $V -f rawvideo -pix_fmt bgr24 - | python3 -I scripts/bagheal.py skin/mp_full2.json | python3 -I scripts/bagheal.py skin/alice_R.json "$A,bot=0.9,groove=0" | python3 -I scripts/bagheal.py skin/alice_L.json "$A,bot=2.0,groove=tear" | python3 -I scripts/neon.py | ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 3840x2160 -r 24 -i - -i $V -map 0:v -map 1:a -vf "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p,lutyuv=y='clip(val,16,235)':u='clip(val,16,240)':v='clip(val,16,240)'" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset fast -crf 15 -profile:v high -c:a copy -shortest -movflags +faststart Zymerex-FAQ1-Santarelli-4K-v4b.mp4 && echo DONE
