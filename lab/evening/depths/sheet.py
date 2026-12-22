import sys
from PIL import Image
out,cols,scale=sys.argv[1],int(sys.argv[2]),float(sys.argv[3])
ims=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
ims=[i.resize((int(i.width*scale),int(i.height*scale))) for i in ims]
w,h=ims[0].size; r=-(-len(ims)//cols)
W=Image.new('RGB',(w*cols,h*r))
for i,m in enumerate(ims): W.paste(m,((i%cols)*w,(i//cols)*h))
W.save(out)
