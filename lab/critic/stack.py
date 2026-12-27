import sys,glob,os
from PIL import Image
# stack.py <film dir> <out prefix> [maxh]  — lays successive sheets under each other
d,out=sys.argv[1:3]; H=int(sys.argv[3]) if len(sys.argv)>3 else 1900
pages=[];cur=[];h=0
for f in sorted(glob.glob(d+'/[0-9]*.jpg')):
    im=Image.open(f)
    if cur and h+im.height>H: pages.append(cur);cur=[];h=0
    cur.append(im);h+=im.height
if cur: pages.append(cur)
for i,p in enumerate(pages):
    c=Image.new('RGB',(max(x.width for x in p),sum(x.height for x in p)),'white');y=0
    for x in p: c.paste(x,(0,y));y+=x.height
    c.save(f'{out}-{i:02d}.jpg',quality=85)
print(out,len(pages))
