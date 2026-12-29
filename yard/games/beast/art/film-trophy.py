#!/usr/bin/env python3
"""film-trophy.py FROM [KEY=FILE...] : the trophies' photographs as the game has them (client/skin/photo-files.ts `trophyPhotos`), FROM/FILE.png -> client/skin/trophies/film/KEY.webp, 384 px square.
Each is cut out clean as a figure is (film-cut.py), fills its square, stands on its middle, and is taken up a little in the darks: in the bar it is 28 px large on a black ground."""
import os, sys, numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
clean=__import__('film-cut').clean
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../client/skin/trophies/film/'); SIDE,FILLS=384,.97
def made(src,like=None):
    """`like`: the box and the scale of the picture it changes places with."""
    r=clean(Image.open(src).convert('RGBA'),True); A=np.asarray(r)[...,3]; ys,xs=np.where(A>24); box=(int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1)
    if like is None: k=FILLS*SIDE/max(box[2]-box[0],box[3]-box[1]); like=(k,(box[0]+box[2])/2,(box[1]+box[3])/2)
    k,x,y=like; a=np.asarray(r).astype(float); rgb=a[...,:3]/255; a[...,:3]=(rgb**.84*1.06).clip(0,1)*255; r=Image.fromarray(a.astype('uint8'))
    big=r.resize((round(r.width*k),round(r.height*k)),Image.LANCZOS); p=Image.new('RGBA',(SIDE,SIDE)); p.paste(big,(round(SIDE/2-x*k),round(SIDE/2-y*k))); return p,like
if __name__=='__main__':
    os.makedirs(O,exist_ok=True); D=os.path.join(sys.argv[1],''); LIKE={}
    for row in sorted(sys.argv[2:],key=lambda r: r.split('=')[0].endswith('_works')):
        key,f=row.split('='); base=key.removesuffix('_works'); p,like=made(D+f+'.png',LIKE.get(base) if key!=base else None); LIKE.setdefault(base,like); p.save(O+key+'.webp',quality=82,method=6); print(key,os.path.getsize(O+key+'.webp')//1024,'KB')
