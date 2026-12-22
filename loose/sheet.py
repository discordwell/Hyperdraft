import sys
from PIL import Image
from pathlib import Path
out,*files=sys.argv[1:]
ims=[Image.open(f).convert("RGB") for f in files]
desk=[i for i in ims if i.width>i.height]; ph=[i for i in ims if i.width<=i.height]
W=1000
desk=[i.resize((W,int(i.height*W/i.width))) for i in desk]; ph=[i.resize((230,int(i.height*230/i.width))) for i in ph]
rows=(len(desk)+1)//2; dh=max(i.height for i in desk); phh=max([i.height for i in ph] or [0])
s=Image.new("RGB",(2010,rows*(dh+10)+phh),"white")
for k,i in enumerate(desk): s.paste(i,((k%2)*(W+10),(k//2)*(dh+10)))
for k,i in enumerate(ph): s.paste(i,(k*280,rows*(dh+10)))
s.save(out,quality=85)
