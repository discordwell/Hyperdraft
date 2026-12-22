import sys
from PIL import Image
out,*n=sys.argv[1:]
im=[Image.open(f'~/wt/depths/shots/{x}.png').convert('RGB') for x in n]
w=sum(i.width for i in im); o=Image.new('RGB',(w,max(i.height for i in im))); x=0
for i in im: o.paste(i,(x,0)); x+=i.width
o.save(f'~/wt/depths/shots/{out}.png')
