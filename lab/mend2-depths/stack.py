import sys
from PIL import Image
# stack.py out.jpg in1 in2 ...  : puts sheets under one another, no wider than 1700
ims=[Image.open(p).convert('RGB') for p in sys.argv[2:]]
w=max(i.width for i in ims); h=sum(i.height for i in ims)
S=Image.new('RGB',(w,h),'white'); y=0
for i in ims: S.paste(i,(0,y)); y+=i.height
S.save(sys.argv[1],quality=80); print(S.size)
