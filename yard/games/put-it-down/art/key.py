# The key picture from nearer by, with the two of the first page on the lid. From yard/: python3 games/put-it-down/art/key.py FIRST.png OUT.png [TITLE.webp] (FIRST: the picture the look was taken from, key.png up to 698bcc8f2b6; TITLE: the first page's picture with the same leg in the air)
import sys
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from pathlib import Path
G=Path(__file__).resolve().parents[1]; FIRST,OUT,TITLE=[*sys.argv[1:],None][:3]
key=Image.open(FIRST).convert('RGB'); title=Image.open(f'{G}/art/bg.title.webp').convert('RGB')
s=1672/1920; small=title.resize((1672,round(574*s)),Image.LANCZOS); a=np.asarray(key.convert('L'),float); b=np.asarray(small.convert('L'),float)
off=min(range(0,941-b.shape[0]+1),key=lambda y:np.abs(a[y:y+b.shape[0],::7]-b[:, ::7]).mean()); print('offset',off,np.abs(a[off:off+b.shape[0]]-b).mean())
big=key.resize((3344,1882),Image.LANCZOS)  # twice, so that who is set in stays as fine as he was painted
rng=np.random.default_rng(40)
arr=lambda im: np.asarray(im,float)
img=lambda x: Image.fromarray(x.clip(0,255).astype('uint8'))
def soft(draw,r=1.2):
    m=Image.new('L',big.size,0); draw(ImageDraw.Draw(m)); return m.filter(ImageFilter.GaussianBlur(r))

# 1. The middle leg stood on the floor, so that the piano looked propped and not carried: its shaft is shorter, the castor in the air and its shadow under it.
BY,TOP,END=48,898,1000  # how far up; the shaft from its capital to its collar
was=big.copy(); W=arr(was); clean=W.copy()
clean[TOP-2:1086,1600:1730]=W[TOP-2:1086,1710:1840]; clean[1086:1104,1600:1730]=W[1100:1118,1600:1730]  # the same wall and floor beside it
leg=lambda d:(d.polygon([(1621,TOP-1),(1707,TOP-1),(1703,1032),(1637,1032)],fill=255),d.rectangle([1646,1030,1698,1062],fill=255),d.ellipse([1645,1040,1712,1102],fill=255))
big=Image.composite(img(clean),big,soft(leg))
band=tuple(int(v) for v in W[1066:1078,1740:1800].reshape(-1,3).mean(0))
wob=lambda x,y,rx,ry,n=46:[(x+rx*np.cos(t)*(1+.035*rng.normal()),y+ry*np.sin(t)*(1+.10*rng.normal())) for t in np.linspace(0,2*np.pi,n,endpoint=False)]
big.paste(band,(0,0),soft(lambda d:d.polygon(wob(1672,1089,40,8),fill=255),.8))
short=was.copy(); part=was.crop((1600,TOP,1730,END)).resize((130,END-TOP-BY),Image.LANCZOS); short.paste(part,(1600,TOP)); short.paste(was.crop((1600,END,1730,1104)),(1600,END-BY))
def new(d):
    l,r=lambda t:1624.5+(1642.5-1624.5)*t,lambda t:1703+(1697.5-1703)*t
    d.polygon([(l(0)+2,TOP-9),(r(0)-2,TOP-9),(r(0),TOP),(r(1),END-BY),(l(1),END-BY),(l(0),TOP)],fill=255); d.rectangle([1641,END-BY-1,1699,1030-BY],fill=255); d.rectangle([1652,1029-BY,1692,1050-BY],fill=255); d.ellipse([1653.5,1046-BY,1700,1092-BY],fill=255)
big=Image.composite(short,big,soft(new,.7))
if TITLE is not None:  # only where the leg is, so that the rest stays as it was
    whole=big.crop((0,2*off,3344,2*off+2*b.shape[0])).resize(title.size,Image.LANCZOS); m=Image.new('L',big.size,0); ImageDraw.Draw(m).rectangle([1606,888,1724,1112],fill=255)
    m=m.filter(ImageFilter.GaussianBlur(4)).crop((0,2*off,3344,2*off+2*b.shape[0])).resize(title.size,Image.LANCZOS); Image.composite(whole,title,m).save(TITLE,quality=92,method=6)

# 2. The two on the lid, in the paint of the picture: its strokes over them, no green left at the edge of the cut, and a shadow as hard as everybody else's.
def strokes(w,h):
    n=rng.normal(size=(h+60,w+60)); out=sum(np.roll(n,(3*i//2,-i),(0,1)) for i in range(14)); out=out[30:30+h,30:30+w]
    out=arr(Image.fromarray(((out-out.min())/(np.ptp(out))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))); return (out-out.mean())/out.std()
def feet(x): return 234-(x-575)*0.029
def figure(name,grown,turn=0):
    im=Image.open(f'{G}/art/{name}.webp').convert('RGBA'); k=grown*s  # art is kept at twice its size on the board
    im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    if turn: im=im.rotate(turn,expand=True,resample=Image.BICUBIC)
    p=arr(im); rgb,al=p[...,:3],p[...,3:]
    most=np.maximum(rgb[...,0],rgb[...,2]); rgb[...,1]=np.where(rgb[...,1]>most*.985,most*.8,rgb[...,1])*1.0 if name.startswith('foe.night') else np.minimum(rgb[...,1],most)
    rgb=rgb*np.array([1.0,.985,.955])+strokes(im.width,im.height)[...,None]*4.2
    return Image.fromarray(np.concatenate([rgb.clip(0,255),al],2).astype('uint8'),'RGBA')
r0=arr(big); ROPE=np.zeros(r0.shape[:2],bool); box=np.s_[570:700,1490:1850]; ROPE[box]=(r0[box][...,0]>120)&(r0[box][...,0]-r0[box][...,2]>38)
ROPE=np.asarray(Image.fromarray(ROPE.astype('uint8')*255).filter(ImageFilter.MaxFilter(5)))>0  # it lies on top and takes no shadow
def shade(pts,by=.42):
    """A hard-edged shadow on the lid: what lies there, darker and bluer."""
    global big
    m=soft(lambda d:[d.polygon(p,fill=255) for p in pts],.8); m=Image.fromarray(np.where(ROPE,0,np.asarray(m)).astype('uint8')); big=Image.composite(img(arr(big)*np.array([by*.8,by*.95,by*1.35])),big,m)
def put(im,x,y): big.paste(im,(round(x),round(y)),im)
boy=figure('foe.boy.stands',1.42); X,Y=676*s*2,(off+feet(676)*s)*2
shade([wob(X-62,Y-3,104,10),wob(X-10,Y+4,54,9)]); put(boy,X-boy.width/2,Y-boy.height+8)
man=figure('foe.night.sits',1.42,-1.5); X,Y=893*s*2,(off+feet(893)*s)*2
shade([wob(X-30,Y+30,300,13,90)]); put(man,X-man.width/2,Y-man.height+58)
x,y,w=392,104,928; h=round(w*9/16); big.crop((2*x,2*y,2*(x+w),2*(y+h))).resize((1672,941),Image.LANCZOS).save(OUT); print((x,y,w,h))
Image.open(OUT).crop((40,0,1545,941)).resize((1200,750),Image.LANCZOS).save(f'{G}/cover.webp',quality=82)  # for the shelf and a sent link (game.json)
