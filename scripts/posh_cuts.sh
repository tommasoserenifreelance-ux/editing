#!/usr/bin/env bash
# Build 25fps vertical 1080x1920 proxies used by src/PoshRecap from the raw files
# in public/posh (downloaded from the GitHub release, not committed), plus the
# reference soundtrack.
set -euo pipefail
cd "$(dirname "$0")/../public/posh"
mkdir -p proxy
enc="-an -r 25 -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -g 5"
stock() { # out file crop_x_fraction
  ffmpeg -v error -y -i "$2" -vf "scale=-2:1920:flags=lanczos,crop=1080:1920:(iw-1080)*$3:0,setsar=1" $enc "proxy/$1.mp4"; }
ffmpeg -v error -y -i posh_2811.mov -vf "scale=1080:1920,setsar=1" $enc proxy/night.mp4
stock arno 0_Florence_Tuscany_1280x720.mp4 0.45
stock ponte 0_Florence_Italy_1280x720.mp4 0.5
stock duomo 636973_Ancient_Architecture_1280x720.mp4 0.87
ffmpeg -v error -y -i reference.mp4 -vn -ac 2 -ar 48000 ref_audio.wav
