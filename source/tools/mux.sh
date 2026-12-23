#!/bin/bash
set -euo pipefail
if [ "${CUT:-}" = page ]; then
  folder=page; name=Two-Lilies; sec=16
elif [ "${CUT:-}" = lily ]; then
  folder=lily; name=The-Lily-Bed; sec=24
elif [ "${CUT:-}" = portrait ]; then
  folder=portraits; name=The-Portrait-Turns; sec=80
else
  folder=atelier; name=The-Painted-Atelier; sec=160
fi
audio="${SCORE:-src/waltz.m4a}"
ffmpeg -v error -y -r 60 -i "film/$folder/cut.h264" -stream_loop -1 -i "$audio" -map 0:v -map 1:a -t "$sec" -c:v copy -c:a aac -b:a 224k -ar 48000 -af "volume=-1.5dB,afade=t=in:d=0.56,afade=t=out:st=$((sec-2)).12:d=1.82" -movflags +faststart -metadata title="The Snow Queen • ${name//-/ }" "output/$name.mp4"
ffprobe -v error -show_entries format=size,duration:stream=width,height,r_frame_rate,codec_name,nb_frames -of json "output/$name.mp4"

