cd ~/lab/clankers17/out; ~/venv/bin/python - "$@" <<'P'
import sys
from PIL import Image
o,*f=sys.argv[1:]; i=[Image.open(x+'.jpg') for x in f]; s=Image.new('RGB',(sum(x.width+10 for x in i),max(x.height for x in i))); a=0
for x in i: s.paste(x,(a,0)); a+=x.width+10
k=min(1,1500/s.width) if s.width>1500 else 1.3
s.resize((int(s.width*k),int(s.height*k))).save(o)
P
