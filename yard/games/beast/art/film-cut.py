#!/usr/bin/env python3
"""film-cut.py FROM TABLE.json [FILE...] : puts photographed figures into the game (client/skin/body/film-figure.ts). TABLE: {"shots": {file:
[painting under FROM, tall]}, "who": {figure: [high, stands, strikes, frightened, and what else]}, "reasons": {fight: {figure: [whose, stands]}}, "fallen": {file: painting}, "bits": [file of one round whom small things fly], "finer": {file: how much larger than the rest it is kept, for one who sits and is large on the stage}, "wide": {file: how wide its picture may get}, "through": {file with a hole in it: [what is seen there, shut and open]}, "behind": {file: painting}}.
Each is cut out clean, made 640 px high as he stands upright and no wider than 860, written to client/skin/figures/film/<file>.webp, and its measures into shots.json there. `tall`: how high he would stand upright in the painting, in its px,
judged by head, hands and boots; a third number says where across the picture his middle is, for one who has no foot under him.
With files named, those and the new ones alone are cut."""
import sys, json, os, numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from scipy import ndimage as nd
D,T=(os.path.join(sys.argv[1],''),json.load(open(sys.argv[2]))) if os.path.basename(sys.argv[0])=='film-cut.py' else ('',{'shots':{},'who':{}}); SHOTS,WHO=T['shots'],T['who']   # high: film-figure.ts `Shots.high`; film-trophy.py takes `clean` alone
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../client/skin/figures/film/')
HIGH,WIDE,LONG=640,860,480   # as he stands upright; the widest a picture gets; one who lies on the floor
def clean(im,bits=False):   # bits: what flies about him is part of him (coins out of a bag), and no speck the painter left
    a=np.asarray(im.convert('RGBA'),float); al=a[...,3]/255; rgb=a[...,:3]
    # the painter's leftovers: pure red or yellow patches at the edge
    hi,lo=rgb.max(2),rgb.min(2); al=np.where((hi>200)&(lo<40)&(hi-np.sort(rgb,2)[...,1]>-1)&((hi-lo)>190),0,al)
    lab,n=nd.label(al>.08); size=nd.sum(np.ones_like(al),lab,range(1,n+1)); al=al*np.isin(lab,1+np.flatnonzero(size>(24 if bits else max(400,.004*size.max()))))
    al=np.clip((al-.22)/.62,0,1)
    core=nd.binary_erosion(al>.97,iterations=2); idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True); near=rgb[idx[0],idx[1]]
    dist=nd.distance_transform_edt(~core); w=np.clip(dist/2.5,0,1)[...,None]
    grey=rgb.mean(2,keepdims=True); own=np.where(np.abs(rgb-grey).max(2,keepdims=True)>38,grey*.9,rgb)
    return Image.fromarray(np.dstack([np.where((dist>7)[...,None],own,rgb*(1-w)+near*w),al*255]).clip(0,255).astype('uint8'))
def made(f):
    src,tall,*mid=SHOTS[f]
    im=Image.open(D+src+'.png').convert('RGBA'); fine=HIGH*T.get('finer',{}).get(f,1); half=min(1,1.4*fine/tall); r=clean(im.resize((round(im.width*half),round(im.height*half)),Image.LANCZOS),f in T.get('bits',())); A=np.asarray(r)[...,3]; ys,xs=np.where(A>12); r=r.crop((max(0,xs.min()-3),max(0,ys.min()-3),xs.max()+4,ys.max()+4)); k=min(fine/(tall*half),T.get('wide',{}).get(f,WIDE)/r.width); r=r.resize((round(r.width*k),round(r.height*k)),Image.LANCZOS)
    r.save(O+f+'.webp',quality=80,method=6); A=np.asarray(r)[...,3]; low=int(np.flatnonzero((A>128).any(1))[-1]); c=np.flatnonzero((A[max(0,low-24):low+1]>128).any(0))
    more={}
    if f in T.get('through',{}):   # what is one flat black on it (the inside of the Doorman's coat) is a hole, with something behind it: its corners, from the top left round, and the two pictures of what is there
        B=np.asarray(r).astype(float); lum=B[...,:3].max(2); lab,_=nd.label((lum<16)&(B[...,3]>200)); hole=nd.binary_fill_holes(lab==1+np.argmax(np.bincount(lab.ravel())[1:])); ys,xs=np.where(hole); P=np.c_[xs,ys]
        near=nd.binary_dilation(hole,iterations=2); B[...,3]=np.where(hole,0,np.where(near,B[...,3]*np.clip((lum-10)/26,0,1),B[...,3])); Image.fromarray(B.astype('uint8')).save(O+f+'.webp',quality=80,method=6)
        more={'through':[P[np.argmax(P@np.array(v))].tolist() for v in ((-1,-1),(1,-1),(1,1),(-1,1))],'behind':T['through'][f]}
    return {'file':f,'size':list(r.size),'foot':[round(r.width*mid[0]) if mid else int(c.min()+c.max())//2,low],'tall':round(k*half*tall),**more}
def read(name): return json.load(open(O+name)) if os.path.exists(O+name) else {}
def write(name,what): open(O+name,'w').write(json.dumps(what,indent=1)+'\n')
if __name__=='__main__':
    os.makedirs(O,exist_ok=True); there=lambda f: os.path.exists(D+SHOTS[f][0]+'.png'); reasons=T.get('reasons',{})
    rows=[*read('shots.json').values(),*(r for room in read('reasons.json').values() for r in room.values())]; M={m['file']:m for r in rows for p,ms in r.items() if p!='high' for m in (ms if p=='more' else [ms])}
    files=[f for f in dict.fromkeys([*(f.rstrip('~') for _,*poses in WHO.values() for f in poses),*(f for room in reasons.values() for _,f in room.values())]) if there(f)]
    todo=[f for f in files if f in sys.argv[3:] or not sys.argv[3:] or f not in M or not os.path.exists(O+f+'.webp')]
    with ProcessPoolExecutor(6) as pool:
        for m in pool.map(made,todo): M[m['file']]=m; print(m['file'],m['size'],m['foot'],os.path.getsize(O+m['file']+'.webp')//1024,'KB',flush=True)
    # A name with ~ behind it is the same picture, turned over.
    for f in [f for _,*poses in WHO.values() for f in poses if f.endswith('~') and f[:-1] in M]: M[f]={**M[f[:-1]],'flip':True}
    there_=there; there=lambda f: there_(f.rstrip('~'))
    # Where the front guard's line to the cage's door is in his hand, from his soles' middle to the left and up, in his heights.
    for f,at in T.get('holds',{}).items():
        if f in M: M[f]={**M[f],'holds':at}
    J={who:{'high':high,**{pose:M[f if there(f) else poses[0]] for pose,f in zip(('stands','strikes','frightened'),poses)},**({'more':[M[f if there(f) else poses[0]] for f in poses[3:]]} if poses[3:] else {})} for who,(high,*poses) in WHO.items()}; write('shots.json',J)
    # The fights where somebody stands otherwise, for a reason that is seen on him (photo-files.ts `REASONS`).
    write('reasons.json',{room:row for room,all in reasons.items() if (row:={who:{**J[whose],'stands':M[f]} for who,(whose,f) in all.items() if there(f)})})
    # What is seen through a hole in one of them, whole and without the edge of its print.
    for name,src in T.get('behind',{}).items():
        if os.path.exists(D+src+'.png'): b=Image.open(D+src+'.png').convert('RGB'); b.crop((14,14,b.width-14,b.height-14)).resize((400,600),Image.LANCZOS).save(O+name+'.webp',quality=80,method=6)
    # Those who lie on a room's floor (body/foe-still.ts `LIES`): so long of the picture's width, the lowest of him at its foot.
    for name,src in T.get('fallen',{}).items():
        r=clean(Image.open(D+src+'.png')); A=np.asarray(r)[...,3]; ys,xs=np.where(A>128); r=r.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)); k=.94*LONG/r.width; r=r.resize((round(r.width*k),round(r.height*k)),Image.LANCZOS)
        p=Image.new('RGBA',(LONG,round(.47*LONG))); p.paste(r,((p.width-r.width)//2,p.height-r.height)); p.save(O+name+'.webp',quality=80,method=6)
    __import__('film-small').small()
