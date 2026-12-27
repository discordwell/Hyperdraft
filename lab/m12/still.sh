#!/bin/bash
# still.sh out from scale scene:size ... : stills of laid scenes side by side, cut from `from` (part of the height) down
o=$1; f=$2; k=$3; shift 3; cd ~/lab/m12
for x in "$@"; do SETTLE=${SETTLE:-7000} STILL=1 TAIL=1 ./g ${x%:*} 0 0 ${x#*:} > /dev/null; done
~/venv/bin/python - "$o" "$f" "$k" "$@" <<'P'
import sys
from PIL import Image
o,f,k,*xs=sys.argv[1:]; f=float(f); k=float(k); a=[]
for x in xs:
    s,z=x.split(':'); i=Image.open(f'~/lab/m12/out/shots/{s}-{z}-still.png').convert('RGB'); i=i.crop((0,int(i.height*f),i.width,i.height)); a.append(i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS))
W=0;rows=[[]]
for i in a:
    if W+i.width>2000: rows.append([]); W=0
    rows[-1].append(i); W+=i.width
S=Image.new('RGB',(max(sum(i.width for i in r) for r in rows),sum(max(i.height for i in r) for r in rows)));y=0
for r in rows:
    x=0
    for i in r: S.paste(i,(x,y)); x+=i.width
    y+=max(i.height for i in r)
S.save(f'~/lab/m12/out/{o}.jpg',quality=88); print(S.size)
P
