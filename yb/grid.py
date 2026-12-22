import sys
from PIL import Image
out, scale, cols, *names = sys.argv[1:]
scale=float(scale); cols=int(cols)
ims=[Image.open(n if '/' in n else f'~/wt/yugioh/shots/{n}.png').convert('RGB') for n in names]
ims=[i.resize((int(i.width*scale),int(i.height*scale)),Image.LANCZOS) for i in ims]
w=max(i.width for i in ims)+8; h=max(i.height for i in ims)+8; rows=-(-len(ims)//cols)
s=Image.new('RGB',(w*cols,h*rows),'white')
for k,i in enumerate(ims): s.paste(i,(k%cols*w,k//cols*h))
s.save(f'/tmp/yb/{out}.png')
