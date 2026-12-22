import sys
from PIL import Image
out,w,*fs=sys.argv[1:]; w=int(w); ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((w,round(i.height*w/i.width)),3) for i in ims]
n=len(ims) if w<600 else 2; h=max(i.height for i in ims); rows=-(-len(ims)//n); s=Image.new('RGB',(n*(w+6),rows*(h+6)),'white')
for k,i in enumerate(ims): s.paste(i,((k%n)*(w+6),(k//n)*(h+6)))
s.save(out)
