#!/usr/bin/env python3
"""grid.py out dir from to [cols] [width] [x0,y0,x1,y1]: frames laid in a grid, numbered"""
import sys
from PIL import Image, ImageDraw
out,d,a,b,*r=sys.argv[1:]; cols=int(r[0]) if r else 4; w=int(r[1]) if len(r)>1 else 480; crop=tuple(map(int,r[2].split(','))) if len(r)>2 else None
step=int(r[3]) if len(r)>3 else 1
ims=[]
for i in range(int(a),int(b)+1,step):
    im=Image.open(f'{d}/{i:03}.jpg')
    if crop: im=im.crop(crop)
    im=im.resize((w,round(im.height*w/im.width))); ImageDraw.Draw(im).text((4,4),str(i),fill='white'); ims.append(im)
h=ims[0].height; rows=-(-len(ims)//cols); S=Image.new('RGB',(cols*w,rows*h))
for i,im in enumerate(ims): S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(out,quality=85)
