import sys
from PIL import Image
out,cols,scale=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); ims=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
ims=[m.resize((int(m.width*scale),int(m.height*scale)),Image.LANCZOS) for m in ims]; w,h=ims[0].size
W=Image.new('RGB',((w+8)*cols,(h+8)*-(-len(ims)//cols)))
for i,m in enumerate(ims): W.paste(m,((i%cols)*(w+8),(i//cols)*(h+8)))
W.save(out)
