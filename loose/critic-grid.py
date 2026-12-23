import sys
from PIL import Image
# grid.py out cols w files...
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); f=sys.argv[4:]
ims=[Image.open(x).convert('RGB') for x in f]; h=round(ims[0].height*w/ims[0].width)
S=Image.new('RGB',(cols*(w+5),-(-len(f)//cols)*(h+5)),'white')
for k,i in enumerate(ims): S.paste(i.resize((w,h)),((k%cols)*(w+5),(k//cols)*(h+5)))
S.save(out,quality=85); print(out,S.size)
