import sys
from PIL import Image
out, *names = sys.argv[1:]
ims=[Image.open(f'~/wt/yugioh/shots/{n}.png').convert('RGB') for n in names]
w=sum(i.width for i in ims)+10*(len(ims)-1); h=max(i.height for i in ims)
s=Image.new('RGB',(w,h),'white'); x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+10
s.save(f'/tmp/yb/{out}.png')
