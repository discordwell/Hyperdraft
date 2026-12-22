import sys
from PIL import Image
cols,w=int(sys.argv[1]),int(sys.argv[2]); ims=[Image.open(f'/tmp/d/shots/{n}.png').convert('RGB') for n in sys.argv[3:]]
ims=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in ims]
h=max(i.height for i in ims); rows=-(-len(ims)//cols); o=Image.new('RGB',(cols*(w+6),rows*(h+6)),'white')
for k,i in enumerate(ims): o.paste(i,((k%cols)*(w+6),(k//cols)*(h+6)))
o.save('/tmp/d/shots/grid.png')
