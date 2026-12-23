#!/bin/bash
# cut.sh <machine> <film dir> <film name> <from ms> <to ms> <out> [cols] [mark index]: pictures between two moments, on one sheet
S="-F $HOME/.ssh/$WORKERS"; h=worker$1
ssh $S $h "cd $2 && ~/venv/bin/python - $3 $4 $5 ${7:-4} ${8:-0}" <<'P'
import json, sys
from PIL import Image, ImageDraw
name,a,b,cols,mk=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
F=json.load(open(f'shots/{name}/film.json')); m=F['marks'][mk]['ms']; fs=[f for f in F['frames'] if m+a<=f[0]<=m+b]
n=cols*5; st=max(1,len(fs)/n); fs=[fs[int(i*st)] for i in range(min(n,len(fs)))]
w,h=Image.open(f'shots/{name}/'+fs[0][1]).size; W=2560//cols; H=W*h//w
s=Image.new('RGB',(cols*W,-(-len(fs)//cols)*H))
for i,(t,f) in enumerate(fs):
    im=Image.open(f'shots/{name}/'+f).resize((W,H)); ImageDraw.Draw(im).text((8,H-14),str(int(t-m)),fill='red'); s.paste(im,((i%cols)*W,(i//cols)*H))
s.save('/tmp/pk-cut.jpg',quality=84)
P
scp -q $S $h:/tmp/pk-cut.jpg $6
