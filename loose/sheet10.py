import sys
from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f).convert('RGB') for f in fs]; w=860
ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]; h=max(i.height for i in ims); c=2
o=Image.new('RGB',(w*c,h*((len(ims)+c-1)//c)))
for k,i in enumerate(ims): o.paste(i,(w*(k%c),h*(k//c)))
o.save(sys.argv[1])
