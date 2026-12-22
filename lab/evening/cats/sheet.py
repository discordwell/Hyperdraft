import sys
from PIL import Image
o,cols,*fs=sys.argv[1:]; cols=int(cols); ims=[Image.open('shots/'+f+'.png') for f in fs]; w,h=ims[0].size
if w>1000: ims=[i.crop((0,40,1728,934)).resize((1000,517)) for i in ims]; w,h=1000,517
S=Image.new('RGB',(w*cols,h*((len(ims)+cols-1)//cols)))
for i,m in enumerate(ims): S.paste(m,((i%cols)*w,(i//cols)*h))
S.save('shots/'+o+'.png')
