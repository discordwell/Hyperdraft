import sys
from PIL import Image
out,cols,w,*fs=sys.argv[1:]; cols=int(cols); w=int(w)
ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((w,i.height*w//i.width)) for i in ims]; h=max(i.height for i in ims)
W=Image.new('RGB',(cols*(w+6),-(-len(ims)//cols)*(h+6)))
for k,i in enumerate(ims): W.paste(i,(k%cols*(w+6),k//cols*(h+6)))
W.save(out)
