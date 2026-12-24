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
