import sys
from PIL import Image
out,w,cols,*names=sys.argv[1:]; w,cols=int(w),int(cols)
ims=[Image.open(n).convert('RGB') for n in names]; ims=[i.resize((w,round(i.height*w/i.width))) for i in ims]
h=ims[0].height; rows=-(-len(ims)//cols); S=Image.new('RGB',(cols*(w+6),rows*(h+6)),'white')
for k,i in enumerate(ims): S.paste(i,((k%cols)*(w+6),(k//cols)*(h+6)))
S.save(out,quality=88)
