"""strip.py <frames folder> <out.jpg> [cols] [from] [to] [every] [w]: pictures of a film side by side, by their number"""
import sys,glob
from PIL import Image, ImageDraw
d,out=sys.argv[1:3]; cols,a,b,ev,w=[int(x) for x in (sys.argv[3:]+['8','0','999','1','220'][len(sys.argv)-3:])]
fs=sorted(glob.glob(d+'/*'))[a:b][::ev]
ims=[Image.open(f).convert('RGB') for f in fs]; h=round(ims[0].height*w/ims[0].width)
rows=-(-len(ims)//cols); o=Image.new('RGB',(cols*(w+4),rows*(h+16)),'white'); dr=ImageDraw.Draw(o)
for i,im in enumerate(ims):
    x,y=(i%cols)*(w+4),(i//cols)*(h+16); o.paste(im.resize((w,h)),(x,y)); dr.text((x+2,y+h+1),str(a+i*ev),fill='black')
o.save(out,quality=85); print(o.size)
