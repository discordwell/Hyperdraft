import sys
from PIL import Image
out,h,*n=sys.argv[1:]; h=int(h)
ims=[Image.open(f'{x if x.startswith('/') else '/tmp/m/shots/'+x}.png').convert('RGB') for x in n]; ims=[i.resize((int(i.width*h/i.height),h)) for i in ims]
o=Image.new('RGB',(sum(i.width+8 for i in ims),h)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+8
o.save(out,quality=88); print(o.size)
