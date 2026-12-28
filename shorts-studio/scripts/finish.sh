#!/bin/bash
# finish.sh <slug> <title> <folder label>: 1080p copy into the repo, README row
cd /home/user/shorts-studio; bash scripts/save_repo.sh "$1" "$2" && python3 - "$1" "$2" <<'P'
import sys
p='/home/user/Mamba-luxury-/shorts-studio/README.md'; s=open(p).read(); row=f"| {sys.argv[2]} | `entrega/{sys.argv[1]}/` |\n"
if row not in s: s=s.replace("\nLos vídeos están en 1080p",row+"\nLos vídeos están en 1080p",1); open(p,'w').write(s)
P
echo SAVED
