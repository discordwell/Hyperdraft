"""box.py <film> <out> from to cols w left right top bottom [every]: a part of each picture, by parts of its size, the ms under it"""
import sys,json
from PIL import Image, ImageDraw
d,out=sys.argv[1:3]; a,b,cols,w=map(int,sys.argv[3:7]); l,r,t,u=map(float,sys.argv[7:11]); ev=int(sys.argv[11]) if len(sys.argv)>11 else 1
f=json.load(open(d+'/film.json')); fs=f['frames']; sel=list(range(a,min(b,len(fs)),ev)); w0,h0=Image.open(d+'/'+fs[0][1]).size
h=int((u-t)*h0*w/((r-l)*w0)); o=Image.new('RGB',(cols*(w+4),-(-len(sel)//cols)*(h+14)),'white'); dr=ImageDraw.Draw(o)
for k,i in enumerate(sel):
    c=Image.open(d+'/'+fs[i][1]).convert('RGB').crop((int(w0*l),int(h0*t),int(w0*r),int(h0*u))).resize((w,h)); x,y=(k%cols)*(w+4),(k//cols)*(h+14); o.paste(c,(x,y))
    ms=fs[i][0]; s=' '.join(s['name'] for s in f['sounds'] if ms-40<s['ms']<=ms); dr.text((x+2,y+h+1),f'{i} {ms}ms {s}',fill='black')
o.save(out,quality=85); print(len(fs),o.size)
