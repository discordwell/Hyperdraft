# Her overalls in the fight take the colour they have in the key picture (the painter made them denim there). Once, on the pictures as
# take_in.py makes them. From this game's folder: python3 art/clothes.py OUTDIR, then copy them into art/.
import sys, glob, numpy as np
from PIL import Image, ImageFilter
from pathlib import Path
out=Path(sys.argv[1]); out.mkdir(parents=True,exist_ok=True)
def cloth(rgb):
    h=np.asarray(Image.fromarray(rgb.astype('uint8')).convert('HSV'),float); H=h[...,0]*360/255; S=h[...,1]/255; V=h[...,2]/255
    return H,S,V
def show(name,rgb,m): print(name, rgb[m].mean(0).round(), rgb[m].std(0).round(), m.sum())
c=np.asarray(Image.open('key.png').convert('RGB'))[420:900,900:1500]
H,S,V=cloth(c); m=(H>225)&(H<300)&(S>.12)&(V>.2)&(V<.62); m[:, :250]=False; show('key',c,m)
kmean,kstd=c[m].astype(float).mean(0),c[m].astype(float).std(0)
for f in sorted(glob.glob('art/mover.1.*.webp')):
    i=Image.open(f).convert('RGBA'); a=np.asarray(i).astype(float); rgb=a[...,:3]; H,S,V=cloth(rgb)
    m=(H>195)&(H<260)&(S>.1)&(V>.13)&(a[...,3]>0); show(f[4:],rgb,m)
    soft=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8)),float)[...,None]/255
    calm=np.asarray(i.convert('RGB').filter(ImageFilter.MedianFilter(5)),float)*.65+rgb*.35
    mean,std=rgb[m].mean(0),rgb[m].std(0)
    new=(calm-mean)*(kstd.mean()/std.mean())+kmean
    r=np.clip(rgb*(1-soft)+new*soft,0,255); Image.fromarray(np.dstack([r,a[...,3]]).astype('uint8')).save(out/Path(f).name,quality=92,method=6)
# And where she stands in the street before the house (street.py and take_in.py make those two): only in her box.
for n,box,low in (('bg.house',(1034,712,1106,853),None),('bg.start',(664,408,742,566),(148,672-664,726-664))):
    i=Image.open(f'art/{n}.webp').convert('RGB'); p=i.crop(box); rgb=np.asarray(p).astype(float); H,S,V=cloth(rgb)
    m=(H>205)&(H<245)&(S>.22)&(V>.2)
    if low: m[low[0]:,:low[1]]=False; m[low[0]:,low[2]:]=False  # beside the turn-ups lies her shadow
    show(n,rgb,m)
    soft=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)),float)[...,None]/255
    new=(rgb-rgb[m].mean(0))*.9+kmean+[14,12,14]
    i.paste(Image.fromarray(np.clip(rgb*(1-soft)+new*soft,0,255).astype('uint8')),box[:2]); i.save(out/f'{n}.webp',quality=90,method=6)
