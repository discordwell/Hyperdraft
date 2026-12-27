#!/usr/bin/env python3
"""film-cut.py FROM TABLE.json [NAME...] : puts photographed figures into the game (client/skin/body/film-figure.ts). TABLE: {"shots": {file:
[painting under FROM, tall]}, "who": {figure: [high, stands, strikes, frightened]}}. Each is cut out clean, made 800 px high as he stands upright, written to
client/skin/figures/film/<file>.webp, and its measures into shots.json there. `tall`: how high he would stand upright in the painting, in its px,
judged by head, hands and boots."""
import sys, json, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
D=os.path.join(sys.argv[1],''); T=json.load(open(sys.argv[2])); SHOTS,WHO=T['shots'],T['who']   # high: film-figure.ts `Shots.high`
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../client/skin/figures/film/')
HIGH=800
def clean(im):
    a=np.asarray(im.convert('RGBA'),float); al=a[...,3]/255; rgb=a[...,:3]
    # the painter's leftovers: pure red or yellow patches at the edge
    hi,lo=rgb.max(2),rgb.min(2); al=np.where((hi>200)&(lo<40)&(hi-np.sort(rgb,2)[...,1]>-1)&((hi-lo)>190),0,al)
    lab,n=nd.label(al>.08); size=nd.sum(np.ones_like(al),lab,range(1,n+1)); al=al*np.isin(lab,1+np.flatnonzero(size>max(400,.004*size.max())))
    al=np.clip((al-.22)/.62,0,1)
    core=nd.binary_erosion(al>.97,iterations=2); idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True); near=rgb[idx[0],idx[1]]
    dist=nd.distance_transform_edt(~core); w=np.clip(dist/2.5,0,1)[...,None]
    grey=rgb.mean(2,keepdims=True); own=np.where(np.abs(rgb-grey).max(2,keepdims=True)>38,grey*.9,rgb)
    return Image.fromarray(np.dstack([np.where((dist>7)[...,None],own,rgb*(1-w)+near*w),al*255]).clip(0,255).astype('uint8'))
os.makedirs(O,exist_ok=True); J=json.load(open(O+'shots.json')) if os.path.exists(O+'shots.json') else {}; M={}
want=set(sys.argv[3:])
for who,(high,*poses) in WHO.items():
    if want and who not in want: continue
    row={'high':high}
    for pose,f in zip(('stands','strikes','frightened'),poses):
        src,tall=SHOTS[f]
        if not os.path.exists(D+src+'.png'): f=poses[0]; src,tall=SHOTS[f]
        if f not in M:
            r=clean(Image.open(D+src+'.png')); A=np.asarray(r)[...,3]; ys,xs=np.where(A>12); r=r.crop((max(0,xs.min()-3),max(0,ys.min()-3),xs.max()+4,ys.max()+4)); k=HIGH/tall; r=r.resize((round(r.width*k),round(r.height*k)),Image.LANCZOS)
            r.save(O+f+'.webp',quality=86,method=6); A=np.asarray(r)[...,3]; low=int(np.flatnonzero((A>128).any(1))[-1]); c=np.flatnonzero((A[max(0,low-24):low+1]>128).any(0))
            M[f]={'file':f,'size':list(r.size),'foot':[int(c.min()+c.max())//2,low],'tall':HIGH}
        row[pose]=M[f]
    J[who]=row; print(who,high,{p:(m['file'],m['size'],m['foot']) for p,m in row.items() if p!='high'})
json.dump(J,open(O+'shots.json','w'),indent=1); open(O+'shots.json','a').write('\n')
