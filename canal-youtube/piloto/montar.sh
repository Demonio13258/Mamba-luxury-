#!/bin/bash
# Produce el piloto completo. Uso: ./montar.sh DIR_TRABAJO   (requiere ffmpeg, node+playwright, python con edge-tts y numpy)
set -euo pipefail; cd "$(dirname "$0")"; T=$(realpath -m "$1"); mkdir -p "$T/r"
[ -f "$T/audio/tiempos.json" ] || python3 voz.py "$T/audio"
[ -n "$(ls "$T"/r/p*.mp4 2>/dev/null)" ] || node render.mjs "$T/audio" "$T/r"
python3 sonido.py "$T/audio" "$T/r"
(cd "$T/r" && ls p*.mp4 | sed "s/.*/file '&'/" > lista.txt)
ffmpeg -y -v error -f concat -i "$T/r/lista.txt" -i "$T/r/mezcla.wav" -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=8 -ar 48000 -c:a aac -b:a 192k -movflags +faststart -shortest piloto.mp4
python3 - "$T/audio/tiempos.json" <<'P'
import json,sys
D=json.load(open(sys.argv[1]));o=[]
f=lambda t:f"{int(t//3600):02}:{int(t//60%60):02}:{int(t%60):02},{int(t*1000%1000):03}"
for e in D['escenas']:
    toks=e['texto'].split();ws=e['w'];assert len(toks)==len(ws),(toks,[w['w'] for w in ws]);b=[]
    for i,(k,w) in enumerate(zip(toks,ws)):
        b.append((k,w))
        if i==len(ws)-1 or k.rstrip('»').endswith(('.','?','!','…',':')) or len(' '.join(x for x,_ in b))>38:
            o.append((b[0][1]['t'],w['t']+w['d']+.15,' '.join(x for x,_ in b)));b=[]
open('piloto.srt','w').write('\n'.join(f"{i+1}\n{f(a)} --> {f(min(c,o[i+1][0]) if i+1<len(o) else c)}\n{s}\n" for i,(a,c,s) in enumerate(o)))
P
