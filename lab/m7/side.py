# side.py out a b ... : pictures side by side, 934 high
import sys; from PIL import Image
ims=[Image.open(p).convert('RGB') for p in sys.argv[2:]]; ims=[i.resize((round(i.width*934/i.height),934)) for i in ims]
S=Image.new('RGB',(sum(i.width for i in ims)+8*len(ims),934)); x=0
for i in ims: S.paste(i,(x,0)); x+=i.width+8
S.save(sys.argv[1],quality=86)
