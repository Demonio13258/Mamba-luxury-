#!/bin/bash
# draft.sh <Comp> <bundle> <total> <out.mp4> : half-size draft, 4 workers, resumable chunks, joined at the end
cd "$(dirname "$0")/.."; export COMP=$1 B=$2; N=$3; out=$4; d=${out%.mp4}_parts; export d; mkdir -p $d; S=96
for ((a=0;a<N;a+=S)); do b=$((a+S-1)); [ $b -ge $N ] && b=$((N-1)); echo $(printf %04d $a) $a-$b; done | xargs -P 4 -L1 bash -c 'o=$d/$0.mp4; [ -f $o.ok ] || { node scripts/rend.mjs $B $1 $o ${SC:-0.4} "{\"post\":{\"dpr\":0.4}}" 21 2>&1 | grep -E "done|rror" && [ -s $o ] && touch $o.ok; }'
ls $d/*.mp4 | sed "s#^.*/#file '#;s#\$#'#" > $d/l.txt; ffmpeg -v error -y -f concat -safe 0 -i $d/l.txt -c copy $out && echo ALLDONE $out
