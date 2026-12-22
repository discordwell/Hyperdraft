import sys
from PIL import Image
out,cols,width,*fs=sys.argv[1:]; cols=int(cols); a=[Image.open(f).convert("RGB") for f in fs]; w,h=a[0].size
o=Image.new("RGB",(w*cols,h*((len(a)+cols-1)//cols)))
for i,x in enumerate(a): o.paste(x,(i%cols*w,i//cols*h))
s=int(width)/o.size[0]; o.resize((int(width),int(o.size[1]*s))).save(out)
