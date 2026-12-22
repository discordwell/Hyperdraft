#!/bin/bash
# sheet.sh <film> <cols> <w> : contact sheet
. ~/venv/bin/activate; python3 - "$@" <<'P'
import sys,glob
from PIL import Image
d,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); a=int(sys.argv[4]) if len(sys.argv)>4 else 0; b=int(sys.argv[5]) if len(sys.argv)>5 else 99
f=sorted(glob.glob(f'/tmp/pkm/screen/film/{d}/*.png'))[a:b]
im=[Image.open(x).convert('RGB') for x in f]; h=round(w*im[0].height/im[0].width)
s=Image.new('RGB',(cols*w,h*((len(im)+cols-1)//cols)))
for i,x in enumerate(im): s.paste(x.resize((w,h)),((i%cols)*w,(i//cols)*h))
s.save(f'/tmp/pkm/screen/film/{d}.jpg',quality=82)
P
