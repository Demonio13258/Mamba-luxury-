#!/bin/bash
# sheet.sh <out.jpg> <cols> <files...>: labelled contact sheet
out=$1; cols=$2; shift 2; montage "$@" -tile ${cols}x -geometry 378x672+3+3 "$out" 2>/dev/null || python3 - "$out" "$cols" "$@" <<'P'
import sys
from PIL import Image, ImageDraw
o,c,fs=sys.argv[1],int(sys.argv[2]),sys.argv[3:]
r=(len(fs)+c-1)//c; S=Image.new("RGB",(c*340,r*604),"white")
for i,f in enumerate(fs):
    im=Image.open(f).convert("RGB").resize((336,597)); d=ImageDraw.Draw(im); d.text((6,6),f.split("_")[-1],fill="red"); S.paste(im,((i%c)*340,(i//c)*604))
S.save(o,quality=88)
P
