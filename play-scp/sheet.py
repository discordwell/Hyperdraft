import sys
from PIL import Image
o,cols,w,*f=sys.argv[1:]; cols=int(cols); w=int(w)
im=[Image.open(x).convert('RGB') for x in f]; im=[i.resize((w,i.height*w//i.width)) for i in im]; h=max(i.height for i in im)
r=-(-len(im)//cols); s=Image.new('RGB',(w*cols,h*r))
for k,i in enumerate(im): s.paste(i,(k%cols*w,k//cols*h))
s.save(o)
