#!/bin/bash
# par.sh <tag> <scale> <props> <crf> : 4 workers, chunks into out/<tag>/, resumable (finished chunks are skipped)
export BRIDGE_ENTRY=src/sandboxes/cartero/index.tsx COMP=CarteroShort; cd "$(dirname "$0")/.."; mkdir -p out/$1; B=${BUNDLE:-out/bundle}; S=${STEP:-103}
for ((a=0;a<1854;a+=S)); do b=$((a+S-1)); [ $b -gt 1853 ] && b=1853; echo $(printf %04d $a) $a-$b; done | xargs -P 4 -L1 bash -c 'o=out/'$1'/$0.mp4; [ -f $o.ok ] || { node scripts/rend.mjs '$B' $1 $o '$2" '$3' "$4' 2>&1 | grep -E "done|rror" && [ -s $o ] && touch $o.ok; }'
echo ALLDONE
