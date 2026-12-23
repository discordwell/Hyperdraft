# Her back made whole, and her shut: python look/body/shut.py <name> <her painting, twice the dots of its numbers.png> <folder>
# Two pictures with the dots of the painting come out of it: `her-open.png`, her back one line and ten openings in her, and `her-closed.png`, the same without openings (asked for so, 2026-12-23). Both go into the game with
#   python look/body/make.py <name> <folder>/her-open.png --shut <folder>/her-closed.png
# A painting whose back is whole needs the second picture only.
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import make as mk
G=json.loads((Path(__file__).resolve().parent/f'{sys.argv[1]}.json').read_text()); src,out=sys.argv[2],sys.argv[3]
im=mk.keyed(src); A=np.asarray(im).astype(np.float32); H,W=A.shape[:2]; rgb=A[...,:3].copy(); al=A[...,3]/255
orig=rgb.copy(); X=np.arange(W); Y=np.arange(H)[:,None]
def soft(m,r): return np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
def blur(a,r): return np.dstack([np.asarray(Image.fromarray(a[...,c].clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) for c in range(a.shape[2])])
def drawn(fn,ss=3):
    m=Image.new('L',(W,H),0); fn(ImageDraw.Draw(m)); return np.asarray(m).astype(np.float32)/255
rng=np.random.default_rng(7)
def grain(x0,y0,x1,y1):
    p=orig[y0:y1,x0:x1]; hi=p-blur(p,9); hi=hi[12:-12,12:-12]; t=np.concatenate([hi,hi[:,::-1]],1); t=np.concatenate([t,t[::-1]],0)
    return np.tile(t,(H//t.shape[0]+1,W//t.shape[1]+1,1))[:H,:W]
# 1. the line of her back
top=np.array([np.argmax(al[:,x]>.5) for x in X]).astype(float)
px=[540,570,600,640,700,1010,1364,1716,2068,2400,2440,2500]; py=[top[x] for x in px]
q=np.interp(X,px,py)
k=np.exp(-np.linspace(-2.2,2.2,161)**2); k/=k.sum(); q2=np.convolve(np.pad(q,80,mode='edge'),k,'valid'); w=np.clip((X-560)/60,0,1)*np.clip((2430-X)/60,0,1); line=np.where((X>=540)&(X<=2440),top*(1-w)+q2*w,top)
zone=(X>560)&(X<2430)
# 2. plain hide from the line to the strip
right=orig[690:970,2400:2640].reshape(-1,3).mean(0); left=orig[800:940,500:580].reshape(-1,3).mean(0); t=np.clip((X-580)/(2400-580),0,1)[:,None]
hide=np.broadcast_to((left*(1-t)+right*t)[None],(H,W,3)).copy()
# the cap: how her back is lit, by the distance from its line, taken where it is whole
cap=np.stack([np.mean([orig[int(top[x])+d,x] for x in range(2400,2640,3)],0) for d in range(70)]); base=cap[55:].mean(0)
D=(Y-line[None,:]); d=np.clip(D,0,68.99); i=d.astype(int); f=(d-i)[...,None]; prof=cap[i]*(1-f)+cap[i+1]*f; hide=hide*(prof/base)
# where it meets the strip
rows=np.stack([orig[y,2404:2456].mean() for y in range(930,1016)]); rel=rows/rows[:30].mean(); m=np.ones((H,3)); m[930:1016]=rel[:,None]; hide=hide*m[:,None,:]
hide=hide+grain(2390,690,2660,985)*.6
seam=1003; a=np.clip((X-590)/80,0,1)*np.clip((2425-X)/40,0,1); U=(a[None,:]*(Y<seam)*(D>=-1))
rgb=np.where(U[...,None]>0,rgb*(1-U[...,None])*(al[...,None]>.99)+hide*np.where(al[...,None]>.99,U[...,None],1),rgb)
edge=np.clip(D+.5,0,1); al2=np.where(zone[None,:]&(Y<seam),edge,al)
# her panes at the old roots stay
def poly(o,grow): 
    c=np.mean(o,0); return drawn(lambda g:g.polygon([tuple(((np.array(p)-c)*(1+grow/np.linalg.norm(np.array(p)-c))+c)*2) for p in o],fill=255))
for o in G['eyes']['arm']:
    m=soft(poly(o,7),2)[...,None]; rgb=rgb*(1-m)+orig*m
# 3. the lower openings closed: colour runs in from the ribs
def laplace(c,mask,ok,step=6,n=2500):
    h,w=H//step,W//step; s=lambda a:np.asarray(Image.fromarray(a.astype(np.float32)).resize((w,h),Image.BOX)); free=s(mask.astype(np.float32))>0.01; valid=(s(ok.astype(np.float32))>.99)&~free
    v=np.dstack([s(c[...,j]*1.0) for j in range(3)]); run=free; kn=valid; v[~kn]=v[kn].mean(0)
    for _ in range(n):
        num=0;den=0
        for ax,sh in((0,1),(0,-1),(1,1),(1,-1)):
            k2=np.roll(kn|run,sh,ax)[...,None]; num=num+np.roll(v,sh,ax)*k2; den=den+k2
        v=np.where(run[...,None],num/np.maximum(den,1),v)
    return np.dstack([np.asarray(Image.fromarray(v[...,j].astype(np.float32)).resize((W,H),Image.BICUBIC)) for j in range(3)])
hole=(al<.5)&(Y>1120)&(Y<1360)&(X[None,:]>690)&(X[None,:]<2400)
inside=np.zeros((H,W),bool)
for (l,tt,r,b) in G['places'][5:]: inside|=(X[None,:]>l*2-20)&(X[None,:]<r*2+20)&(Y>tt*2-14)&(Y<b*2+30)
# only what is open within her, not the sky under her: flood by columns from the strip
sky=np.zeros((H,W),bool)
for x in range(690,2400):
    c=np.where(al[:,x]>.5)[0]; sky[c.max()+1:,x]=True
hole=hole&~sky
fat=(soft(hole.astype(np.float32),14)>.02)&~sky&(Y>1136)
keep=np.zeros((H,W),bool)
for o in G['eyes']['watch']: keep|=poly(o,7)>.5
body=(al>.99)&~fat&~keep; near=soft(sky.astype(np.float32),6)>.02; fat&=~keep
belly=np.array([ (np.where(al[:,x]>.5)[0].max() if (al[:,x]>.5).any() else 0) for x in X]).astype(float)
T0=1137; R=64
def cols(x0,x1):
    """how the pale hide is lit under the strip: from there to near her belly, and the last dots along it"""
    u=np.linspace(0,1,120); up=[];dn=[]
    for x in range(x0,x1,3):
        bb=belly[x]; ys=T0+u*(bb-R-T0); up.append([orig[int(round(y)),x] for y in ys]); dn.append([orig[int(bb)-d,x] for d in range(R)])
    return np.mean(up,0),np.mean(dn,0)
pu,pd=cols(2404,2456)
def sm(p,n): k=np.ones(n)/n; return np.stack([np.convolve(np.pad(p[:,c],n//2,mode='edge'),k,'valid')[:len(p)] for c in range(3)],1)
pu=sm(pu,9); tint=np.stack([orig[1200:1300,x-10:x+10].reshape(-1,3).mean(0) for x in (1012,1364,1716,2068,2430)]); tx=[1012,1364,1716,2068,2430]; tt=np.stack([np.interp(X,tx,tint[:,c]/tint[-1,c]) for c in range(3)],1)
db=belly[None,:]-Y; uu=np.clip((Y-T0)/np.maximum(belly[None,:]-R-T0,1),0,1)*119; i0=np.minimum(uu.astype(int),118); ff=(uu-i0)[...,None]; pale=pu[i0]*(1-ff)+pu[i0+1]*ff
dd=np.clip(db,0,R-1.001); j=dd.astype(int); gg=(dd-j)[...,None]; edgy=pd[j]*(1-gg)+pd[j+1]*gg; ease=np.clip((db-R+14)/14,0,1)[...,None]; pale=np.where((db<R)[...,None],edgy*(1-ease)+pale*ease,pale)*tt[None]
low=pale+grain(2420,1180,2600,1300)*.6
aa=np.clip((X-650)/70,0,1)*np.clip((2412-X)/30,0,1); L=soft(((Y>=T0-3)&(db>=0)&(X>650)[None,:]&(X<2412)[None,:]).astype(np.float32),1.2)*aa[None,:]*(Y>=T0-4)
for o in G['eyes']['watch']: L=L*(1-soft(poly(o,7),1.5))
wide=soft(hole.astype(np.float32),2)>.02; L=np.where(wide&(db>=0),1,L); closed=rgb*(1-L[...,None])+low*L[...,None]; ac=np.where((wide|(L>.5))&(db>=0),1,al2)
def save(c,a,n): Image.fromarray(np.dstack([c.clip(0,255),a*255]).round().astype(np.uint8),'RGBA').save(f'{out}/{n}.png')
save(closed,ac,'her-closed')
# 4. the upper openings cut, with a lip as the lower ones have
S=4; pts=[(l*2,t2*2,r*2,988) for (l,t2,r,b) in G['places'][:5]]; big=np.zeros((H,W),np.float32)
for (l,t2,r,b) in pts:
    q=Image.new('L',((r-l+80)*S,(b-t2+80)*S),0); ImageDraw.Draw(q).rounded_rectangle((40*S,40*S,(r-l+40)*S,(b-t2+40)*S),radius=58*S,fill=255); q=np.asarray(q.resize((r-l+80,b-t2+80),Image.LANCZOS)).astype(np.float32)/255
    big[t2-40:b+40,l-40:r+40]=np.maximum(big[t2-40:b+40,l-40:r+40],q)
e=soft(big,5); gy,gx=np.gradient(e); lit=-(gx*.45+gy*.9); band=np.clip(e*2,0,1)*(1-big); s=np.clip(lit/ (np.abs(lit).max()+1e-6),-1,1)
o=rgb.copy(); up=np.clip(s,0,1)[...,None]; dn=np.clip(-s,0,1)[...,None]
o=o*(1-band[...,None]*dn*.0); 
# light from the upper left: the far lip (below and to the right) takes it, the near one is in shade
o=o+ (np.array([150,104,132])-o)*(band[...,None]*up*.75); o=o*(1-band[...,None]*dn*.55)
ao=al2*(1-big); save(o,ao,'her-open')
