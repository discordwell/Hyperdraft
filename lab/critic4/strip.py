#!/usr/bin/env python3
# strip.py out.jpg cols width files...
import sys
from PIL import Image, ImageDraw
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f).convert("RGB") for f in fs]; h=round(ims[0].height*w/ims[0].width)
S=Image.new("RGB",(c*(w+4),-(-len(ims)//c)*(h+18)),"white"); D=ImageDraw.Draw(S)
for i,(f,im) in enumerate(zip(fs,ims)): x,y=(i%c)*(w+4),(i//c)*(h+18); S.paste(im.resize((w,h)),(x,y)); D.text((x+2,y+h+2),f.split("/")[-1],fill="black")
S.save(o,quality=80)
