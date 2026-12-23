#!/bin/bash
set -euo pipefail
if [ "${1:-}" = --reel ]; then
  folder=reel; name=The-Snow-Queen-In-Motion; fps=60; frames=3600
else
  folder=book; name=The-Snow-Queen-Animated; fps=30; frames=14400
fi
movie="output/$name.mp4"
extra=(-map_chapters -1 -map 0:v -map 1:a)
if [ "$folder" = book ]; then
 node tools/pages.mjs
 extra=(-i film/book/chapter.txt -i output/The-Snow-Queen-Animated.srt -map_chapters 2 -map 0:v -map 1:a -map 3:s -c:s mov_text -metadata:s:s:0 language=eng -disposition:s:0 0)
fi
ffmpeg -v error -y -r "$fps" -i "film/$folder/cut.h264" -i "film/$folder/score.wav" "${extra[@]}" -c:v copy -c:a aac -ar 48000 -b:a 224k -movflags +faststart -metadata title="${name//-/ }" "$movie"
ffprobe -v error -show_entries format=size,duration:stream=width,height,r_frame_rate,codec_name,nb_frames -of json "$movie"
test "$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$movie")" = "$frames"
ffmpeg -v error -xerror -i "$movie" -f null -

