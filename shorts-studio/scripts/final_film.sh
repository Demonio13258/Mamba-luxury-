#!/bin/bash
# final_film.sh <Comp> <total> <slug> <8 check frames...>: gate if missing, then 1440x2560 in 8 resumable parts through render_final.mjs, 4 at a time
cd "$(dirname "$0")/.."; export BRIDGE_ENTRY=src/sandboxes/serie/index.tsx C=$1; N=$2; export G=out/gate_$3 D=out/final_$3; shift 3; F=($@); mkdir -p $D $G
grep -q "ALL GREEN" $G/fx_gate.md 2>/dev/null || node scripts/fx_gate.mjs $C $G --frames $(IFS=,; echo "${F[*]}") > $G/log.txt 2>&1
grep -q "ALL GREEN" $G/fx_gate.md || { echo GATE_NOT_GREEN; tail -20 $G/log.txt; exit 1; }
echo GATE_GREEN
for i in 0 1 2 3 4 5 6 7; do a=$((N*i/8)); b=$((N*(i+1)/8-1)); echo "$a-$b ${F[i]}"; done | xargs -P 4 -L1 bash -c 'n=$(printf %04d ${0%-*}); o=$D/p$n.mp4; [ -f $o.ok ] && exit 0; mkdir -p $D/t$n; TMPDIR=$PWD/$D/t$n node scripts/render_final.mjs $C $o $G --range $0 --check $1 --concurrency 1 > $D/p$n.log 2>&1 && touch $o.ok; rm -rf $D/t$n; tail -1 $D/p$n.log'
[ $(ls $D/*.ok | wc -l) = 8 ] || { echo PARTS_MISSING; exit 1; }
ls $D/p*.mp4 | sed "s#^.*/#file '#;s#\$#'#" > $D/l.txt; echo ALLDONE
