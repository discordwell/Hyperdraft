import sys
from PIL import Image
o='~/lab/dr10/out/'; name,w,cols,*fs=sys.argv[1:]; w=int(w); cols=int(cols)
a=[Image.open(o+f+'.png').convert('RGB') for f in fs]; a=[x.resize((w,x.height*w//x.width)) for x in a]; h=max(x.height for x in a)
W=Image.new('RGB',(w*cols,h*((len(a)+cols-1)//cols)))
for i,x in enumerate(a): W.paste(x,(w*(i%cols),h*(i//cols)))
W.save(o+name+'.png')
