#!/usr/bin/env bash
# Synthesises the music bed and sound effects with FFmpeg (no licensed audio needed).
# Output: public/sfx/{music,whoosh,click,impact}.mp3
set -euo pipefail
cd "$(dirname "$0")/../public/sfx"
DUR=${1:-36}

# Warm pad (root + fifth + octave, 4-chord loop) over a soft 96 BPM pulse.
ROOT='if(eq(mod(floor(t/2.5),4),0),110,if(eq(mod(floor(t/2.5),4),1),87.31,if(eq(mod(floor(t/2.5),4),2),130.81,98)))'
PAD="0.11*min(1,mod(t,2.5)*3)*(sin(2*PI*$ROOT*t)+0.55*sin(2*PI*1.4983*$ROOT*t)+0.4*sin(2*PI*2*$ROOT*t)+0.18*sin(2*PI*3*$ROOT*t))"
KICK="0.55*exp(-mod(t,0.625)*14)*sin(2*PI*48*mod(t,0.625)+7*(1-exp(-mod(t,0.625)*35)))"
HAT="0.05*exp(-mod(t+0.3125,0.625)*60)*(random(1)*2-1)"
ffmpeg -y -loglevel error -f lavfi -i "aevalsrc='$PAD+$KICK+$HAT':s=44100:d=$DUR" \
	-af "lowpass=f=4000,aecho=0.8:0.6:180|340:0.25|0.15,afade=t=in:d=1.5,afade=t=out:st=$((DUR-3)):d=3,volume=1.2" -ac 2 -c:a libmp3lame -b:a 160k music.mp3

ffmpeg -y -loglevel error -f lavfi -i "anoisesrc=c=pink:d=0.7:a=0.9:r=44100" \
	-af "highpass=f=300,lowpass=f=5000,afade=t=in:d=0.35:curve=exp,afade=t=out:st=0.35:d=0.35,volume=0.9" -ac 2 -c:a libmp3lame -b:a 160k whoosh.mp3

ffmpeg -y -loglevel error -f lavfi -i "aevalsrc='0.8*exp(-t*90)*sin(2*PI*1900*t)+0.5*exp(-t*140)*(random(2)*2-1)':s=44100:d=0.12" -ac 2 -c:a libmp3lame -b:a 160k click.mp3

ffmpeg -y -loglevel error -f lavfi -i "aevalsrc='0.9*exp(-t*4)*sin(2*PI*(42+60*exp(-t*12))*t)+0.35*exp(-t*18)*(random(3)*2-1)':s=44100:d=1.0" \
	-af "lowpass=f=2500" -ac 2 -c:a libmp3lame -b:a 160k impact.mp3
ls -la
