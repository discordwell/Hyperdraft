import sys; sys.path.insert(0,'~/wt/kin'); sys.path.insert(0,'/tmp/kin')
from sim import BOOK
from PIL import Image,ImageDraw
import os
root=os.path.expanduser('~/pictures/assets/card_art/')
which=sys.argv[1]; cs=[c for c in BOOK.cards.values() if (c.kind!='kin')==(which=='charm')]
W,H,N=230,200,8
im=Image.new('RGB',(W*N,(H+18)*((len(cs)+N-1)//N)),'white'); d=ImageDraw.Draw(im)
for i,c in enumerate(cs):
    p=root+c.art[len('card/'):]
    a=Image.open(p).convert('RGB'); a.thumbnail((W-6,H-4)); x,y=i%N*W,i//N*(H+18); im.paste(a,(x,y)); d.text((x+2,y+H),c.name+' ('+os.path.basename(c.art)[:-4][:18]+')',fill='black')
im.save(f'/tmp/kin/fit_{which}.jpg',quality=80); print(im.size)
