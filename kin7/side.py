import sys
from PIL import Image
*names, out = sys.argv[1:]
a=[Image.open(n).convert('RGB') for n in names]
W=sum(i.size[0] for i in a)+10*len(a); H=max(i.size[1] for i in a)
o=Image.new('RGB',(W,H),'white'); x=0
for i in a: o.paste(i,(x,0)); x+=i.size[0]+10
o.save(out); print(o.size)
