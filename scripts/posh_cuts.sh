#!/usr/bin/env bash
# Build 25fps vertical 1080x1920 proxies used by src/PoshRecap from the raw files
# in public/posh (downloaded from the GitHub release, not committed), plus the
# reference soundtrack.
set -euo pipefail
cd "$(dirname "$0")/../public/posh"
mkdir -p proxy
enc="-an -r 25 -fps_mode cfr -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -g 1 -bf 0"  # intra-only: exact seeks in Remotion
# Every source frame becomes exactly one 25fps frame (setpts conform, no
# duplicated or dropped frames = no stutter). Source second s sits at
# s * fps / 25 in the proxy; src/PoshRecap converts with the same factors.
stock() { # out file crop_x_fraction source_fps
  ffmpeg -v error -y -i "$2" -vf "setpts=PTS*$4/25,scale=-2:1920:flags=lanczos,crop=1080:1920:(iw-1080)*$3:0,setsar=1" $enc "proxy/$1.mp4"; }
ffmpeg -v error -y -i posh_2811.mov -vf "setpts=PTS*24/25,scale=1080:1920,setsar=1" $enc proxy/night.mp4
stock arno 0_Florence_Tuscany_1280x720.mp4 0.45 30000/1001
stock ponte 0_Florence_Italy_1280x720.mp4 0.5 25
stock duomo 636973_Ancient_Architecture_1280x720.mp4 0.87 2997/125
[ -f ref_audio.wav ] || ffmpeg -v error -y -i reference.mp4 -vn -ac 2 -ar 48000 ref_audio.wav
# billiard room (IMG_4375, 4K 60fps portrait) as 2.4x slow motion, and the
# billiard close-up from the Daisy's Dining video (25fps)
ffmpeg -v error -y -i billiard_room.mov -vf "setpts=PTS*60/25,scale=1080:1920,setsar=1" $enc proxy/billiard_room.mp4
ffmpeg -v error -y -ss 29 -t 4 -i billiard_close.mp4 -vf "scale=1080:1920:flags=lanczos,setsar=1" $enc proxy/billiard_close.mp4
