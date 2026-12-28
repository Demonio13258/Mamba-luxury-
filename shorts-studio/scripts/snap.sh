#!/bin/bash
# snap.sh <slug>: frozen copy of the code for a final render (render_final bundles from source for every part)
cd "$(dirname "$0")/.."; S=/home/user/snap_$1; rm -rf $S; mkdir -p $S/out; cp -r src scripts public package.json tsconfig.json $S/; for f in remotion.config.ts package-lock.json; do [ -f $f ] && cp $f $S/; done; ln -s $PWD/node_modules $S/node_modules; echo $S
