#!/usr/bin/env bash
# Final TikTok encode with FFmpeg.
# Input:  out/raw.mp4 (Remotion render with voiceover, music and SFX)
# Output: out/habbatus-sauda-3d-tiktok.mp4 (1080x1920, 30fps, H.264 High, yuv420p, AAC, faststart)
#         out/cover.jpg (cover frame for the TikTok post)
set -euo pipefail
cd "$(dirname "$0")/.."

IN=out/raw.mp4
OUT=out/habbatus-sauda-3d-tiktok.mp4

# loudnorm brings the mix to TikTok-friendly loudness (-14 LUFS).
ffmpeg -y -loglevel error -i "$IN" \
	-c:v libx264 -preset slow -crf 18 -profile:v high -level:v 4.1 \
	-pix_fmt yuv420p -r 30 -g 60 -bf 2 -vf "setsar=1" \
	-af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 44100 -c:a aac -b:a 160k \
	-movflags +faststart -metadata title="MEXBLU Habbatus Sauda 3D promo" "$OUT"

# Cover: the capsule hero shot just after it snaps shut
ffmpeg -y -loglevel error -ss 13.2 -i "$OUT" -frames:v 1 -q:v 2 out/cover.jpg

ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt -show_entries format=duration,size -of compact "$OUT"
