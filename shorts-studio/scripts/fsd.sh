#!/bin/bash
# fsd.sh <id...>: FSD50K clips into stories/raw (8 at a time)
cd "$(dirname "$0")/.."; mkdir -p stories/raw; cp -n stories/cartero/audio/raw/*.wav stories/raw/ 2>/dev/null
printf '%s\n' "$@" | xargs -P 8 -I{} sh -c '[ -s stories/raw/{}.wav ] || curl -sfL -o stories/raw/{}.wav https://huggingface.co/datasets/Fhrozen/FSD50k/resolve/main/clips/dev/{}.wav || echo FALLA {}'
ls stories/raw | wc -l
