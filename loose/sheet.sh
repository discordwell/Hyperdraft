#!/bin/bash
# sheet.sh out a b c d ... -> 2-col contact sheet
cd ~/wt/play-cats-1/shots; o=$1; shift; . ~/venv/bin/activate; python - "$o" "$@" <<'P'
import sys
from PIL import Image
o,*n=sys.argv[1:]
im=[Image.open(x+'.png') for x in n]
w,h=im[0].size; s=min(1,900/w) if w>500 else 1
W,H=int(w*s),int(h*s); c=2 if w>500 else 5
r=-(-len(im)//c); S=Image.new('RGB',(W*c,H*r))
for i,x in enumerate(im): S.paste(x.resize((W,H)),((i%c)*W,(i//c)*H))
S.save(o+'.png')
P
