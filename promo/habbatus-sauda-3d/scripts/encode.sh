#!/usr/bin/env bash
# Final TikTok encode with FFmpeg.
# Input:  out/raw.mp4 (Remotion render with voiceover, music and SFX)
# Output: out/habbatus-sauda-3d-tiktok.mp4 (1080x1920, 30fps, H.264 High, yuv420p, AAC, faststart)
#         <output>-cover.jpg (cover frame for the TikTok post)
# Usage:  bash scripts/encode.sh [in] [out] [cover-second]
set -euo pipefail
cd "$(dirname "$0")/.."

IN=${1:-out/raw.mp4}
OUT=${2:-out/habbatus-sauda-3d-tiktok.mp4}
COVER_AT=${3:-30.5}
COVER=${OUT%.mp4}-cover.jpg

# loudnorm brings the mix to TikTok-friendly loudness (-14 LUFS).
ffmpeg -y -loglevel error -i "$IN" \
	-c:v libx264 -preset slow -crf 18 -profile:v high -level:v 4.1 \
	-pix_fmt yuv420p -r 30 -g 60 -bf 2 -vf "setsar=1" \
	-af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 44100 -c:a aac -b:a 160k \
	-movflags +faststart -metadata title="MEXBLU Habbatus Sauda 3D promo" "$OUT"

# Cover: the price slam
ffmpeg -y -loglevel error -ss "$COVER_AT" -i "$OUT" -frames:v 1 -q:v 2 "$COVER"

ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt -show_entries format=duration,size -of compact "$OUT"
