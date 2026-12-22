"""Paper people: one figure out of a painting, with scissors. in: /tmp/scpx/cut/*.webp (rembg), out: webp with a paper rim."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
from scipy import ndimage as nd
SRC='/tmp/scpx/cut/'; OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
# key: (file, box in fractions of the cut picture, alpha threshold, cut lines)
F={
 'king':('eth-hero-d-0001-volunteer-king',(0,.1,.62,.94),.6),
 'redline':('eth-hero-sister-redline',(0,0,1,1),.62),
 'graves':('goi-hero-agent-felicity-graves',(0,0,1,1),.5),
 'venn':('goi-hero-captain-crowbar-venn',(0,0,.93,1),.42),
 'cross':('goi-hero-marshal-rane-cross',(.36,.06,1,.86),.6),
 'ilya':('goi-hero-serpent-speaker-ilya',(0,0,1,1),.62),
 'defector':('goi-hero-the-defector-in-blue',(.05,0,1,1),.62),
 'kane':('kbo-hero-captain-ferro-kane',(.24,.1,1,1),.62),
 'lucid':('oar-hero-agent-lucid-marr',(0,0,1,1),.6),
}
RIM=(243,239,226)
for k,(f,b,t) in F.items():
    im=Image.open(SRC+f+'.webp').convert('RGBA'); w,h=im.size
    im=im.crop((int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)))
    s=760/im.size[1]; im=im.resize((int(im.size[0]*s),760),Image.LANCZOS)
    pad=22; big=Image.new('RGBA',(im.size[0]+2*pad,im.size[1]+pad)); big.paste(im,(pad,pad)); a=np.asarray(big).astype(float)
    m=nd.gaussian_filter(a[...,3]/255,1.6)>t
    m=nd.binary_opening(m,iterations=3)
    lab,n=nd.label(m)
    if n>1:
        sizes=nd.sum(m,lab,range(1,n+1)); m=lab==(1+int(np.argmax(sizes)))
    m=nd.binary_fill_holes(nd.binary_closing(m,iterations=6)) if k not in ('venn','kane') else nd.binary_closing(m,iterations=4)
    soft=np.clip(nd.gaussian_filter(m.astype(float),1.1),0,1)
    dist=nd.distance_transform_edt(~m); rim=np.clip((9.5-nd.gaussian_filter(dist,2.2))/1.4,0,1); rim[-3:]=rim[-4]
    # the bottom edge is cut straight: no rim below
    rgb=np.asarray(ImageEnhance.Contrast(ImageEnhance.Brightness(big.convert('RGB')).enhance(1.75)).enhance(.97)).astype(float)
    out=np.zeros_like(a); out[...,:3]=rgb*soft[...,None]+np.array(RIM)*(1-soft[...,None]); out[...,3]=np.maximum(soft,rim)*255
    o=Image.fromarray(out.astype('uint8'),'RGBA'); bb=o.getchannel('A').point(lambda x:255 if x>8 else 0).getbbox(); o=o.crop((bb[0],bb[1],bb[2],bb[3])); 
    o=o.resize((round(o.size[0]*560/o.size[1]),560),Image.LANCZOS); o.save(f'{OUT}/{k}.webp',quality=82); print(k,o.size,os.path.getsize(f'{OUT}/{k}.webp'))
