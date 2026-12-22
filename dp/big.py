import sys
from PIL import Image
names=sys.argv[2:]
W=620
ims=[]
for n in names:
    p=Image.open(f'~/pictures/assets/card_art/depths/submarine_fleet/{n}.png').convert('RGB'); p.thumbnail((W,W))
    try:
        h=Image.open(f'~/wt/depths/frontend/src/table/games/depths/hulls/{n}.webp').convert('RGBA'); h.thumbnail((W,W))
    except Exception: h=None
    c=Image.new('RGB',(W,p.height+(h.height if h else 0)+10),(30,90,100)); c.paste(p,(0,0))
    if h: c.paste(h,(0,p.height+10),h)
    ims.append(c)
o=Image.new('RGB',(W*len(ims),max(i.height for i in ims)),(30,90,100))
x=0
for i in ims: o.paste(i,(x,0)); x+=W
o.thumbnail((1900,1900)); o.save(sys.argv[1])
