import sys
from PIL import Image
# zoom.py <game> x0 y0 x1 y1 names... (page points of a 390-wide or 1728-wide picture)
g,x0,y0,x1,y1,*n=sys.argv[1:]
x0,y0,x1,y1=map(float,(x0,y0,x1,y1));out=[]
for k in n:
    a=Image.open(f'~/lab/critic14/{g}/{k}.jpg');s=a.size[0]/(390 if a.size[0]<1000 else 1728)
    out.append(a.crop((int(x0*s),int(y0*s),int(x1*s),int(y1*s))))
o=Image.new('RGB',(max(i.width for i in out),sum(i.height+8 for i in out)));y=0
for i in out: o.paste(i,(0,y));y+=i.height+8
o.save('/tmp/c14g/look.jpg');print(o.size)
