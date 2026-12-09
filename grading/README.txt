# Santarelli grade (ffmpeg -vf): natural flesh tone, slightly rosy, no yellow
# lut3d=santarelli-skin.cube,colorbalance=gm=-0.02:bm=0.015,eq=gamma=1.04
# LUT built with: python3 mklut.py santarelli-skin.cube 0.78 1.0 0.8 0.4  (skin hue target 7 deg)

# Since 10/12 the base is the client's DaVinci grade (zym.santa.*.mov).
# On top of it, face-only correction (hair untouched):
# lut3d=santarelli-davinci-skin.cube   (python3 mkskin.py santarelli-davinci-skin.cube 13 0.85 0.95 0.06)
# applied only inside feathered ellipses on the detected faces: grading/faceonly.py (OpenCV 4.x Haar cascades)
# 09/12 touch-ups on the client's 4K export: grading/retouch.py (skin hue -5deg onto the skin tone line, Alice highlights -3 IRE), then Rec.709 limited range + 16-235 limiter.
# Skin evening (blotches, not lighting) on Elena's face: grading/evenvideo.py + skinsmooth.py

mp_track.py + bagheal.py  (borsa/linea sotto l'occhio, stile "Face Refinement" di Resolve)
  1) ffmpeg -i IN.mp4 -vf scale=1920:1080 -f rawvideo -pix_fmt rgb24 - | python3 mp_track.py face_landmarker.task track.json
     (MediaPipe Face Landmarker su ogni frame, landmark palpebra inferiore + zigomo, smoothing centrato = zero lag)
  2) ffmpeg -i IN.mp4 -f rawvideo -pix_fmt bgr24 - | python3 bagheal.py track.json | ffmpeg -f rawvideo -pix_fmt bgr24 -s 3840x2160 -r 24 -i - ...
     (riempie solo il poligono sotto l'occhio fino alla guancia, mantiene la grana)
