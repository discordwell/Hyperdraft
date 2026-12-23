import sys
from PIL import Image
out,*f=sys.argv[1:]
ims=[Image.open(x) for x in f]; w,h=ims[0].size; s=0.5 if w>800 else 1; W,H=int(w*s),int(h*s); c=2 if w>800 else 4
r=-(-len(ims)//c); S=Image.new('RGB',(W*c,H*r))
for i,m in enumerate(ims): S.paste(m.resize((W,H)),((i%c)*W,(i//c)*H))
S.save(out)
