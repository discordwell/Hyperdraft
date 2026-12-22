import sys, glob, os
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); files = sorted(f for a in sys.argv[4:] for f in glob.glob(a))
h = int(w*2/3); 
ims=[]
for f in files:
    im = Image.open(f).convert("RGB"); im.thumbnail((w, w)); ims.append((os.path.basename(f)[:-4], im))
hh=max(i.size[1] for _,i in ims)+12; rows=(len(ims)+cols-1)//cols
S=Image.new("RGB",(cols*w,rows*hh),"black"); d=ImageDraw.Draw(S)
for k,(n,im) in enumerate(ims):
    x,y=(k%cols)*w,(k//cols)*hh; S.paste(im,(x,y)); d.text((x+2,y+hh-12),n[:int(w/6)],fill="white")
S.save(out,quality=80); print(out,S.size,len(ims))
