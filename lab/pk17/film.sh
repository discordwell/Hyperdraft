#!/bin/bash
# film.sh DIR(in shots) OUT COLS WIDTH FROM TO : a contact sheet of a film with its times
. ~/venv/bin/activate; cd ~/lab/pk17/pg/shots; python - "$@" <<'P'
import glob,os,sys
from PIL import Image, ImageDraw
d,out,cols,w,a,b=sys.argv[1:]; cols,w,a,b=map(int,(cols,w,a,b))
fs=[f for f in sorted(glob.glob(d+'/*.jpg')) if a<=int(os.path.basename(f)[:5])<=b]
ims=[Image.open(f).convert('RGB') for f in fs]; h=ims[0].height*w//ims[0].width
W=Image.new('RGB',(cols*w,(len(ims)+cols-1)//cols*h))
for i,(f,im) in enumerate(zip(fs,ims)):
    im=im.resize((w,h)); ImageDraw.Draw(im).text((4,h-14),os.path.basename(f)[:5],fill='red'); W.paste(im,(i%cols*w,i//cols*h))
W.save(out)
P
