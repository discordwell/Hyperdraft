# sheet.py <out.jpg> <pictures...>: side by side
import sys
from PIL import Image
im=[Image.open(f).convert('RGB') for f in sys.argv[2:]]
h=max(i.height for i in im); s=Image.new('RGB',(sum(i.width for i in im)+10*len(im),h),'white'); x=0
for i in im: s.paste(i,(x,0)); x+=i.width+10
s.save(sys.argv[1],quality=82)
