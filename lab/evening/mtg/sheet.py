import sys
from PIL import Image
out,cols,w,*fs=sys.argv[1:]; cols=int(cols);w=int(w)
ims=[Image.open(f).convert('RGB') for f in fs]; h=int(ims[0].height*w/ims[0].width)
S=Image.new('RGB',(cols*w,((len(ims)+cols-1)//cols)*h))
for i,m in enumerate(ims): S.paste(m.resize((w,h)),((i%cols)*w,(i//cols)*h))
S.save(out)
