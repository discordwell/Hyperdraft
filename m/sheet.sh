#!/bin/bash
# sheet.sh out dir cols w [from to] : contact sheet of a cast
~/venv/bin/python - "$@" <<'P'
import sys,glob,os
from PIL import Image, ImageDraw
out,d,cols,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); a,b=(int(x) for x in (sys.argv[5:7] or (0,99999)))
fs=[f for f in sorted(glob.glob(d+'/*.jpg')) if a<=int(os.path.basename(f)[:-4])<=b]
ims=[Image.open(f).convert('RGB') for f in fs]; h=int(w*ims[0].height/ims[0].width)
c=Image.new('RGB',(cols*(w+4),((len(ims)+cols-1)//cols)*(h+4)))
for i,(f,im) in enumerate(zip(fs,ims)):
    im=im.resize((w,h)); ImageDraw.Draw(im).text((4,4),os.path.basename(f)[:-4],fill='white'); c.paste(im,((i%cols)*(w+4),(i//cols)*(h+4)))
c.save(f'/tmp/m/shots/{out}.png')
P
