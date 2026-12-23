"""cut.py <film> <out> from to every x0 y0 x1 y1 cols [scale]: a part of each picture"""
from PIL import Image
import glob,sys
n,out=sys.argv[1:3]; a,b,ev=map(int,sys.argv[3:6]); x0,y0,x1,y1=map(float,sys.argv[6:10]); c=int(sys.argv[10]); k=float(sys.argv[11]) if len(sys.argv)>11 else 1.5
fs=sorted(glob.glob(f'out/{n}/frames/*') or glob.glob(f'out/{n}/*.jpg')); sel=[i for i in range(a,b,ev) if i<len(fs)]; w,h=Image.open(fs[0]).size
box=(int(w*x0),int(h*y0),int(w*x1),int(h*y1)); W,H=int((box[2]-box[0])*k),int((box[3]-box[1])*k)
o=Image.new('RGB',(c*(W+3),-(-len(sel)//c)*(H+3)),'white')
for j,i in enumerate(sel): o.paste(Image.open(fs[i]).convert('RGB').crop(box).resize((W,H)),((j%c)*(W+3),(j//c)*(H+3)))
o.save(out,quality=85); print(len(fs),o.size)
