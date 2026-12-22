#!/bin/bash
# crop.sh out in x y w h [in x y w h ...] : crops side by side
~/venv/bin/python - "$@" <<'P'
import sys
from PIL import Image
a=sys.argv[2:]; ims=[]
for i in range(0,len(a),5):
    n,x,y,w,h=a[i],*map(int,a[i+1:i+5]); ims.append(Image.open(f'/tmp/m/shots/{n}.png').convert('RGB').crop((x,y,x+w,y+h)))
W=sum(i.width for i in ims)+8*len(ims); c=Image.new('RGB',(W,max(i.height for i in ims))); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width+8
c.save(f'/tmp/m/shots/{sys.argv[1]}.png')
P
