# The key picture from nearer by, with the two of the first page on the lid. From yard/: python3 games/put-it-down/art/key.py FIRST.png OUT.png (FIRST: the picture the look was taken from, key.png up to 698bcc8f2b6)
import sys
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from pathlib import Path
G=Path(__file__).resolve().parents[1]; FIRST,OUT=sys.argv[1:]
key=Image.open(FIRST).convert('RGB'); title=Image.open(f'{G}/art/bg.title.webp').convert('RGB')
s=1672/1920; small=title.resize((1672,round(574*s)),Image.LANCZOS); a=np.asarray(key.convert('L'),float); b=np.asarray(small.convert('L'),float)
off=min(range(0,941-b.shape[0]+1),key=lambda y:np.abs(a[y:y+b.shape[0],::7]-b[:, ::7]).mean()); print('offset',off,np.abs(a[off:off+b.shape[0]]-b).mean())
big=key.resize((3344,1882),Image.LANCZOS)  # twice, so that who is set in stays as fine as he was painted
def feet(x): return 234-(x-575)*0.029
def put(name,x,lean=0,flip=False,up=0,grown=1.42):
    im=Image.open(f'{G}/art/{name}.webp').convert('RGBA')
    k=grown/2*s*2  # art is kept at twice its size on the board
    im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    if lean: im=im.rotate(lean,expand=True,resample=Image.BICUBIC)
    X,Y=x*s*2,(off+feet(x)*s)*2
    sh=Image.new('RGBA',big.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse([X-im.width*.42,Y-7,X+im.width*.42,Y+13],fill=(23,22,27,130)); big.paste(Image.alpha_composite(big.convert('RGBA'),sh.filter(ImageFilter.GaussianBlur(4))).convert('RGB'))
    big.paste(im,(round(X-im.width/2),round(Y-im.height+6-up*2)),im)
put('foe.boy.stands',676); put('foe.night.sits',905)
for n,(x,y,w) in {'chosen':(392,104,928)}.items():
    h=round(w*9/16); big.crop((2*x,2*y,2*(x+w),2*(y+h))).resize((1672,941),Image.LANCZOS).save(OUT); print(n,(x,y,w,h))
