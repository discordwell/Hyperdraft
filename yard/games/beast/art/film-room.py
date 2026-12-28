#!/usr/bin/env python3
"""film-room.py PAINTING.png ROOM [ROOM...] : a room's photograph as the game has it (client/skin/film-room.ts), wall and floor in one picture:
2075 by 758 px, a WebP of some 100 KB, and its small copy."""
import io, os, sys
from PIL import Image, ImageFilter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); small=__import__('film-small').small
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../client/skin/rooms/film/'); MOST,BEST,LEAST=112_000,84,64
def light(im):
    """As fine as fits, for grain and tiles weigh most and are missed least."""
    for quality in range(BEST,LEAST-1,-4):
        b=io.BytesIO(); im.save(b,'WEBP',quality=quality,method=6)
        if b.tell()<=MOST: break
    # One that is all reeds, rust and ripples: a hair softer, which nobody sees on a stage, and a little coarser.
    for soft,quality in ((.5,60),(.65,56),(.65,52)):
        if b.tell()<=1.2*MOST: break
        b=io.BytesIO(); im.filter(ImageFilter.GaussianBlur(soft)).save(b,'WEBP',quality=quality,method=6)
    return b.getvalue(),quality
if __name__=='__main__':
    im=Image.open(sys.argv[1]).convert('RGB'); im=im if im.size==(2075,758) else im.resize((2075,758),Image.LANCZOS); b,q=light(im)
    for room in sys.argv[2:]: open(O+room+'.webp','wb').write(b); print(room,len(b)//1024,'KB at',q)
    small()
