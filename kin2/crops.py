"""crops.py out name:x0,y0,x1,y1 ...   parts of ./shots side by side"""
import sys
from PIL import Image
out,*ps=sys.argv[1:]; ims=[]
for p in ps:
    n,_,b=p.partition(':'); i=Image.open(f'shots/{n}.png').convert('RGB'); ims.append(i.crop(tuple(map(int,b.split(',')))) if b else i)
W=max(1,sum(i.width for i in ims)+8*(len(ims)-1)); s=Image.new('RGB',(W,max(i.height for i in ims)),'white'); x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+8
s.save(out)
