# crops.py out.jpg  "file:x,y,w" ... : each at the page's own size, twice as large for the eye
import sys
from PIL import Image,ImageDraw
out,cols=sys.argv[1],5; spec=sys.argv[2:]
W,H=252*4//3,158*4//3; rows=-(-len(spec)//cols); o=Image.new('RGB',((W+8)*cols,(H+18)*rows),'#f8f4ec'); d=ImageDraw.Draw(o)
for n,s in enumerate(spec):
    f,c=s.rsplit(':',1); x,y,w=map(float,c.split(',')); im=Image.open(f).convert('RGB'); bw=im.width*w; bh=bw*10/16; t=min(im.height*y,im.height-bh); l=im.width*x
    if t<0: print('too wide',s); t=0
    r=im.crop((int(l),int(t),int(l+bw),int(t+bh))).resize((252,158),Image.LANCZOS).resize((W,H),Image.LANCZOS)
    p=((n%cols)*(W+8),(n//cols)*(H+18)); o.paste(r,p); d.text((p[0],p[1]+H+2),f"{f.split('/')[-1][:-4]} {c}",fill='black')
o.save(out,quality=92); print(o.size)
