import sys
from PIL import Image, ImageDraw
out,cols,w,*fs=sys.argv[1:]; cols=int(cols); w=int(w)
ims=[]
for f in fs:
    im=Image.open(f).convert('RGBA'); bg=Image.new('RGBA',im.size,(150,160,150,255)); bg.alpha_composite(im); im=bg.convert('RGB'); im.thumbnail((w,int(w*1.1))); ims.append((f.split('/')[-1].rsplit('.',1)[0],im))
h=max(i.height for _,i in ims)+14; rows=-(-len(ims)//cols)
o=Image.new('RGB',(cols*(w+4),rows*h),(30,30,30)); d=ImageDraw.Draw(o)
for k,(n,i) in enumerate(ims):
    x,y=k%cols*(w+4),k//cols*h; o.paste(i,(x,y+12)); d.text((x+2,y),n,fill=(255,255,255))
o.save(out)
