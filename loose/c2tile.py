import sys
from PIL import Image
# tile sheets vertically: out in...
ims=[Image.open(p).convert('RGB') for p in sys.argv[2:]]
W=max(i.width for i in ims);H=sum(i.height for i in ims)
S=Image.new('RGB',(W,H),'white');y=0
for i in ims: S.paste(i,(0,y));y+=i.height
S.save(sys.argv[1],quality=80);print(S.size)
