#!/bin/bash
# look.sh <Comp> <tag> <f f f ...> : small stills, 4 processes, one contact sheet out/look/<tag>.jpg
cd "$(dirname "$0")/.."; export COMP=$1; t=out/look/$2; shift 2; rm -rf $t; mkdir -p $t; fs=($@)
for w in 0 1 2 3; do l=(); for ((i=w;i<${#fs[@]};i+=4)); do l+=(${fs[i]}); done; [ ${#l[@]} -gt 0 ] && echo $(IFS=,; echo "${l[*]}"); done | xargs -P 4 -I{} bash -c 'node scripts/st.mjs ${BUNDLE:-out/bundle} '$t'/_ {} 0.35 0.4 2>&1 | grep -iE "error|cannot|undefined" | head -5'
bash scripts/sheet.sh $t.jpg ${COLS:-6} $t/*.jpg
