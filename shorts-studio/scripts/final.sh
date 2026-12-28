#!/bin/bash
# final 1440x2560 in 8 resumable parts, each through render_final.mjs (its own gate frame is checked), 4 at a time
cd "$(dirname "$0")/.."; export BRIDGE_ENTRY=src/sandboxes/cartero/index.tsx; mkdir -p out/final
printf '%s\n' "0-231 120" "232-463 300" "464-695 560" "696-927 800" "928-1159 1000" "1160-1391 1200" "1392-1623 1480" "1624-1853 1800" | xargs -P 4 -L1 bash -c 'n=$(printf %04d ${0%-*}); o=out/final/p$n.mp4; [ -f $o.ok ] && exit 0; mkdir -p out/tmp$n; TMPDIR=$PWD/out/tmp$n node scripts/render_final.mjs CarteroShort $o out/gate --range $0 --check $1 --concurrency 1 > out/final/p$n.log 2>&1 && touch $o.ok; rm -rf out/tmp$n; tail -1 out/final/p$n.log'
echo ALLDONE
