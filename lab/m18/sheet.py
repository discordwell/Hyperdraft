"""sheet.py out.png a.png b.png ... side by side"""
import sys
from PIL import Image
ims=[Image.open(p).convert('RGB') for p in sys.argv[2:]]
h=max(i.height for i in ims); W=sum(i.width for i in ims)+8*(len(ims)-1)
s=Image.new('RGB',(W,h),(255,255,255)); x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+8
if W>2200: s=s.resize((2200,int(h*2200/W)))
s.save(sys.argv[1])
