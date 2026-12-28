#!/bin/bash
# save_repo.sh <slug> <title>: 1080p copy (GitHub refuses files over 100 MB) + extras into the repo folder; code and sources synced
W=/home/user/shorts-studio; R=/home/user/Mamba-luxury-/shorts-studio; cd $W; set -e
mkdir -p $R/entrega/$1 $R/stories/raw $R/stories/_audio $R/src/sandboxes
[ -s out/hd_$1.mp4 ] || { ffmpeg -v error -y -i "out/entrega/$2.mp4" -vf scale=1080:1920:flags=lanczos -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p -c:a copy -movflags +faststart out/hd_$1.tmp.mp4; mv out/hd_$1.tmp.mp4 out/hd_$1.mp4; }
cp out/hd_$1.mp4 "$R/entrega/$1/$2 (1080p).mp4"; for f in captions.srt shots.edl fuentes.md creditos_sonido.md subtitulos_fondo_verde.mp4; do cp out/x_$1/$f $R/entrega/$1/; done
cp -r src/videos/serie $R/src/videos/; cp -r src/sandboxes/serie $R/src/sandboxes/; cp scripts/*.{sh,mjs,py} $R/scripts/; cp stories/_audio/*.py $R/stories/_audio/
for k in emus melaza baile; do mkdir -p $R/stories/$k/audio; cp stories/$k/*.md $R/stories/$k/; cp -r stories/$k/voice $R/stories/$k/; cp stories/$k/audio/build.py $R/stories/$k/audio/; done
python3 - <<'P'
import json,re,shutil
R="/home/user/Mamba-luxury-/shorts-studio/stories/"; J=json.load(open("stories/_audio/dev.json"))
ids=sorted({i for k in ("emus","melaza","baile") for i in re.findall(r"^\| (\d+)",open(f"stories/{k}/sfx.md").read(),re.M)})
for i in ids: shutil.copy(f"stories/raw/{i}.wav",R+f"raw/{i}.wav")
json.dump({i:J[i] for i in ids},open(R+"_audio/dev.json","w"),ensure_ascii=False,indent=1)
P
ls -la $R/entrega/$1; du -sh $R
