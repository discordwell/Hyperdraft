#!/bin/bash
# sheet.sh out.png a.png b.png ...
o=$1; shift; . ~/venv/bin/activate; python - "$o" "$@" <<'P'
import sys
from PIL import Image
ims=[Image.open(f).convert('RGB') for f in sys.argv[2:]]; h=844
ims=[i.resize((int(i.width*h/i.height),h)) for i in ims]
w=Image.new('RGB',(sum(i.width+6 for i in ims),h)); x=0
for i in ims: w.paste(i,(x,0)); x+=i.width+6
w.save(sys.argv[1])
P
