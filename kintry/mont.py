import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f).convert('RGB') for f in fs]; w=sum(i.width+10 for i in ims); h=max(i.height for i in ims)
o=Image.new('RGB',(w,h),(255,255,255)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+10
o.save(sys.argv[1])
