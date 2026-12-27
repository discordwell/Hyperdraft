import sys
from PIL import Image
o,*f=sys.argv[1:]; I=[Image.open(x).convert('RGB') for x in f]; h=1000; I=[i.resize((round(i.width*h/i.height),h)) for i in I]
S=Image.new('RGB',(sum(i.width+6 for i in I),h),'white'); x=0
for i in I: S.paste(i,(x,0)); x+=i.width+6
S.save(o,quality=85); print(S.size)
