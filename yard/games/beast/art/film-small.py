#!/usr/bin/env python3
"""film-small.py : the small copy of every photograph the 3D stage draws with, a room, somebody in it, and the Beast's own picture, which lies in the
page's code and stands there blurred until the large one has come (client/skin/photo.ts). It writes the missing and the outdated ones into a folder
`small` beside each, and takes away those whose large one is gone. art/film-cut.py and art/film-room.py call it."""
import os
from PIL import Image
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../client/skin/')
# Folder, which files, how large the longer side of a small one is, its WebP quality.
SETS=[('rooms/film',None,40,40),('figures/film',None,26,45),('figures',['still.webp'],34,45)]
def small():
    for folder,only,side,quality in SETS:
        into=S+folder+'/small/'; os.makedirs(into,exist_ok=True); large=only or [f for f in os.listdir(S+folder) if f.endswith('.webp')]
        for f in set(os.listdir(into))-set(large): os.remove(into+f)
        for f in large:
            if os.path.exists(into+f) and os.path.getmtime(into+f)>=os.path.getmtime(S+folder+'/'+f): continue
            im=Image.open(S+folder+'/'+f); k=side/max(im.size); im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.BOX); im.save(into+f,quality=quality,method=6)
if __name__=='__main__':
    small(); print({folder:(len(os.listdir(S+folder+'/small')),sum(os.path.getsize(S+folder+'/small/'+f) for f in os.listdir(S+folder+'/small'))) for folder,*_ in SETS})
