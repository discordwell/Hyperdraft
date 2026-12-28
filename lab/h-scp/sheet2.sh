#!/bin/bash
# sheet2.sh OUT HEIGHT NAME...   pictures of shots/ side by side at one height
~/venv/bin/python - "$@" <<'P'
import sys
from PIL import Image
out,h,*names=sys.argv[1:]; h=int(h)
a=[Image.open(f'~/lab/h-scp/shots/{n}.jpg').convert('RGB') for n in names]
a=[x.resize((int(x.width*h/x.height),h)) for x in a]
w=Image.new('RGB',(sum(x.width+8 for x in a),h)); x0=0
for x in a: w.paste(x,(x0,0)); x0+=x.width+8
w.save(f'~/lab/h-scp/shots/{out}.jpg')
P
