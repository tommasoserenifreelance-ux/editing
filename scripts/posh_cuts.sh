#!/usr/bin/env bash
# Cut the Posh 28.11 night footage + Florence stock into vertical 1080x1920 25fps shots
# used by src/PoshRecap. Raw files live in public/posh (not committed).
set -euo pipefail
cd "$(dirname "$0")/../public/posh"
mkdir -p cuts
V="1080:1920"
enc="-an -r 25 -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -g 6"
posh() { # name start duration
  ffmpeg -v error -y -ss "$2" -i posh_2811.mov -t "$3" -vf "scale=$V,setsar=1" $enc "cuts/$1.mp4"; }
stock() { # name file start duration crop_x_fraction
  ffmpeg -v error -y -ss "$3" -i "$2" -t "$4" \
    -vf "scale=-2:1920:flags=lanczos,crop=1080:1920:(iw-1080)*$5:0,setsar=1" $enc "cuts/$1.mp4"; }
posh face_blonde 97.1 0.6
posh face_turban 32.0 0.6
posh sign 0.2 1.1
posh singer_wide 4.3 0.6
posh singer_angle 8.2 0.6
posh tux_guys 10.1 1.6
posh toast 15.2 0.6
posh piano 26.3 0.6
posh turban 29.2 0.6
posh gold_singer 36.4 0.6
posh bass 40.4 0.6
posh silhouettes 43.3 0.6
posh girls_dance 46.1 0.6
posh arm_up 55.2 0.6
posh brunette 61.5 1.6
posh drinking 65.6 0.6
posh pouring 71.3 0.6
posh strainer 73.0 0.6
posh girl_drink 76.6 0.6
posh red_crowd 88.8 0.6
posh purple_crowd 85.3 0.6
posh dj 91.5 1.1
posh crop_top 94.3 0.6
posh grey_sweater 99.1 0.6
posh tux_purple 101.3 0.6
posh hands_up 103.9 0.6
posh black_dress 106.75 0.6
posh dancing_two 51.2 0.6
posh crowd_dance 58.0 0.6
posh pool 108.0 2.1
stock arno_aerial 0_Florence_Tuscany_1280x720.mp4 1.0 2.1 0.42
stock ponte_vecchio 0_Florence_Italy_1280x720.mp4 6.0 1.1 0.5
stock duomo 636973_Ancient_Architecture_1280x720.mp4 4.0 1.1 0.87
stock arno_end 0_Florence_Tuscany_1280x720.mp4 9.0 3.6 0.5
