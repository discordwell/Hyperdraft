import sys
from PIL import Image
out,*names=sys.argv[1:]
im=[Image.open(f'~/wt/minecraft/shots/mcm-{n}.png').convert('RGB') for n in names]
h=max(i.height for i in im); c=Image.new('RGB',(sum(i.width for i in im)+20*(len(im)-1),h))
x=0
for i in im: c.paste(i,(x,0)); x+=i.width+20
k=min(1,1900/c.width); c.resize((int(c.width*k),int(c.height*k)),Image.LANCZOS).save(out)
