#!/usr/bin/env bash
# Final TikTok encode with FFmpeg.
# Input:  out/raw.mp4 (Remotion render, CRF 12)
# Output: out/habbatus-sauda-tiktok.mp4  (1080x1920, 30fps, H.264 High, yuv420p, AAC, faststart)
#         out/cover.jpg                  (cover frame for the TikTok post)
set -euo pipefail
cd "$(dirname "$0")/.."

IN=out/raw.mp4
OUT=out/habbatus-sauda-tiktok.mp4

# A silent stereo track is added so the upload always has audio;
# add a trending sound inside TikTok when posting.
ffmpeg -y -loglevel error \
	-i "$IN" \
	-f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100 \
	-map 0:v:0 -map 1:a:0 -shortest \
	-c:v libx264 -preset slow -crf 18 -profile:v high -level:v 4.1 \
	-pix_fmt yuv420p -r 30 -g 60 -bf 2 \
	-vf "scale=1080:1920:flags=lanczos,setsar=1" \
	-c:a aac -b:a 128k \
	-movflags +faststart \
	-metadata title="MEXBLU Habbatus Sauda promo" \
	"$OUT"

# Cover: the price slam (~20.5s)
ffmpeg -y -loglevel error -ss 20.5 -i "$OUT" -frames:v 1 -q:v 2 out/cover.jpg

ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt -show_entries format=duration,size -of compact "$OUT"
