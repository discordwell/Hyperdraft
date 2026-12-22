import sys
from PIL import Image, ImageDraw
out,cols,*fs=sys.argv[1:]; cols=int(cols); w=626
o=Image.new('RGB',(cols*(w+6),-(-len(fs)//cols)*(470)),(30,30,30)); d=ImageDraw.Draw(o)
for k,f in enumerate(fs):
    im=Image.open(f).convert('RGB'); s=w/im.width; im=im.resize((w,int(im.height*s))); e=ImageDraw.Draw(im)
    for x in range(0,w,50): e.line([(x,0),(x,im.height)],fill=(255,255,0) if x%100==0 else (120,120,120),width=1); x%100==0 and e.text((x+2,1),str(x),fill=(255,255,255))
    for y in range(0,im.height,50): e.line([(0,y),(w,y)],fill=(255,255,0) if y%100==0 else (120,120,120),width=1); y%100==0 and e.text((2,y+1),str(y),fill=(255,255,255))
    X,Y=k%cols*(w+6),k//cols*470; o.paste(im,(X,Y+12)); d.text((X+2,Y),f.split('/')[-1],fill=(255,255,255))
o.save(out,quality=88)
