"""crop.py <frames> <out> from to cols w top bottom [every]: a band of each picture"""
import sys,glob
from PIL import Image, ImageDraw
d,out=sys.argv[1:3]; a,b,cols,w=map(int,sys.argv[3:7]); t,u=map(float,sys.argv[7:9]); ev=int(sys.argv[9]) if len(sys.argv)>9 else 1
fs=sorted(glob.glob(d+'/*')); sel=list(range(a,min(b,len(fs)),ev)); w0,h0=Image.open(fs[0]).size; h=int((u-t)*h0*w/w0)
o=Image.new('RGB',(cols*(w+4),-(-len(sel)//cols)*(h+14)),'white'); dr=ImageDraw.Draw(o)
for k,i in enumerate(sel):
    c=Image.open(fs[i]).convert('RGB').crop((0,int(h0*t),w0,int(h0*u))).resize((w,h)); x,y=(k%cols)*(w+4),(k//cols)*(h+14); o.paste(c,(x,y)); dr.text((x+2,y+h+1),str(i),fill='black')
o.save(out,quality=85); print(len(fs),o.size)
