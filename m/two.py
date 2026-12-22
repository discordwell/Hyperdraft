import sys
from PIL import Image
n=sys.argv[1:]; ims=[Image.open(f'/tmp/m/shots/{x}.png').convert('RGB') for x in n]
ims=[i.resize((1000,540) if i.width>i.height else (390,844)) for i in ims]
c=Image.new('RGB',(max(i.width for i in ims)*(2 if len(ims)>1 else 1)+6,sum(i.height+6 for i in ims[::2])))
y=0
for k in range(0,len(ims),2):
    c.paste(ims[k],(0,y)); 
    if k+1<len(ims): c.paste(ims[k+1],(ims[k].width+6,y))
    y+=ims[k].height+6
c.save('/tmp/m/pic_h.png')
