import sys,os
from PIL import Image
# pick.py <sheets dir> <out.jpg> n n n ...
d,out=sys.argv[1:3]; ims=[Image.open(f'{d}/{int(n):03d}.jpg') for n in sys.argv[3:] if os.path.exists(f'{d}/{int(n):03d}.jpg')]
c=Image.new('RGB',(max(x.width for x in ims),sum(x.height for x in ims)),'white');y=0
for x in ims: c.paste(x,(0,y));y+=x.height
c.save(out,quality=85); print(out,c.size)
