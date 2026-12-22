import sys
from PIL import Image
ims=[Image.open(p).convert('RGB') for p in sys.argv[2:]]
w=sum(i.width for i in ims)+10*(len(ims)-1); s=Image.new('RGB',(w,max(i.height for i in ims)),'white'); x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+10
s.save(sys.argv[1])
