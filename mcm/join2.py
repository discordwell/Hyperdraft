import sys
from PIL import Image
out, h, *names = sys.argv[1:]
im=[Image.open(f'~/wt/minecraft/shots/{n}.png').convert('RGB') for n in names]
h=int(h); im=[i.resize((i.width*h//i.height,h)) for i in im]
o=Image.new('RGB',(sum(i.width+8 for i in im),h)); x=0
for i in im: o.paste(i,(x,0)); x+=i.width+8
o.save(out)
