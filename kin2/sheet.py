import sys
from PIL import Image
out,*ps=sys.argv[1:]
ims=[Image.open(p).convert('RGB') for p in ps]
h=max(i.height for i in ims); 
sheet=Image.new('RGB',(sum(i.width for i in ims)+8*(len(ims)-1),h),'white'); x=0
for i in ims: sheet.paste(i,(x,0)); x+=i.width+8
sheet.save(out)
