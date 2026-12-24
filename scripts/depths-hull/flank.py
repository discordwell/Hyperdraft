"""Paints the flank of a boat from close by, which the last page of Depths is written on: plates, seams, rivets, rust and the waterline.
Needs numpy and Pillow: python scripts/depths-hull/flank.py frontend/src/table/games/depths/paint/flank.webp"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R=np.random.default_rng(7); W,H=2400,640
def noise(w,h,fx,fy,o=5):
    a=np.zeros((h,w)); amp=1; t=0
    for i in range(o):
        gx,gy=max(2,int(fx*2**i)),max(2,int(fy*2**i))
        n=Image.fromarray((R.random((gy,gx))*255).astype('uint8')).resize((w,h),Image.BICUBIC); a+=amp*np.asarray(n)/255.; t+=amp; amp*=.55
    a/=t; return (a-a.min())/(a.max()-a.min())
X,Y=np.meshgrid(np.arange(W),np.arange(H)); u=X/W
deck=70+26*(1-np.sin(u*np.pi*.9+.15))+1.5*(noise(W,1,40,2)[0]-.5)
keel=H-30-60*(2*u-1)**2*.5
v=np.clip((Y-deck)/(keel-deck),0,1)
def lerp(stops,t):
    xs=[s[0] for s in stops]; return np.stack([np.interp(t,xs,[s[1][k] for s in stops]) for k in range(3)],-1).astype(float)
# the round of the hull, lit from above on the left
base=lerp([(0,(150,170,170)),(.05,(126,150,153)),(.16,(92,119,126)),(.42,(66,93,103)),(.7,(47,70,82)),(.88,(26,43,54)),(1,(9,20,29))],v)
base*= (1.10-.30*u)[...,None]
big=noise(W,H,5,3,6); fine=noise(W,H,160,60,4); brush=noise(W,H,26,90,4); runs=noise(W,H,220,3,3)
base*=(.80+.40*big)[...,None]*(.90+.20*fine)[...,None]*(.90+.20*brush)[...,None]
# red lead under the waterline
line=.735+.003*np.sin(u*9)+.006*(noise(W,H,30,8,4)-.5); red=np.clip((v-line)/.006,0,1)*(1-.55*np.clip(noise(W,H,40,20,5)-.62,0,1)/.38)
rc=lerp([(0,(150,72,56)),(.8,(128,58,46)),(.9,(70,33,31)),(1,(20,16,20))],v)*(1.12-.3*u)[...,None]*(.72+.5*brush)[...,None]*(.85+.3*fine)[...,None]
base=base*(1-red[...,None])+rc*red[...,None]
wl=np.exp(-((v-line+.012)/.010)**2)*(.35+.65*(noise(W,H,60,20,4)>.42)); base=base*(1-.62*wl[...,None])+np.array([205,208,190])*.62*wl[...,None]
# plates
d=Image.new('L',(W,H),0); g=ImageDraw.Draw(d); hi=Image.new('L',(W,H),0); gh=ImageDraw.Draw(hi); rv=Image.new('L',(W,H),0); gr=ImageDraw.Draw(rv); rh=Image.new('L',(W,H),0); grh=ImageDraw.Draw(rh)
rust=Image.new('L',(W,H),0); gu=ImageDraw.Draw(rust)
dk,kl=deck[0],keel[0]
def P(x,q): i=int(min(W-1,max(0,x))); return dk[i]+q*(kl[i]-dk[i])
rows=[.075,.30,.565,.80]
for q in rows:
    pts=[(x,P(x,q)) for x in range(0,W,12)]+[(W,P(W-1,q))]
    g.line(pts,fill=210,width=3); gh.line([(x,y+3) for x,y in pts],fill=120,width=2)
    for x in range(8,W,22):
        for s in (-9,11):
            y=P(x,q)+s; r=2.6; gr.ellipse((x-r,y-r,x+r,y+r),fill=200); grh.ellipse((x-2.2,y-2.4,x+.4,y-.2),fill=230)
            if R.random()<.10: gu.line((x,y,x+R.normal(0,2),y+R.uniform(20,130)),fill=int(R.uniform(60,190)),width=int(R.integers(3,12)))
q0=[0]+rows+[1]
for k in range(5):
    x=R.uniform(80,330)
    while x<W:
        y0,y1=P(x,q0[k]),P(x,q0[k+1]); g.line((x,y0,x,y1),fill=170,width=3); gh.line((x+3,y0,x+3,y1),fill=95,width=2)
        yy=y0+14
        while yy<y1-6:
            for s in (-10,12): gr.ellipse((x+s-2.6,yy-2.6,x+s+2.6,yy+2.6),fill=180); grh.ellipse((x+s-2.2,yy-2.4,x+s+.4,yy-.2),fill=200)
            yy+=22
        x+=R.uniform(330,560)
f=lambda im,b=0:(np.asarray(im.filter(ImageFilter.GaussianBlur(b)) if b else im)/255.)[...,None]
base=base*(1-.62*f(d,1)); base+=70*f(hi,1); base=base*(1-.45*f(rv,1.2))+62*f(rh,.7)
ru=np.clip(f(rust,5)*1.7,0,1)*(.4+.9*runs[...,None]); base=base*(1-.62*np.clip(ru,0,1))+np.array([122,66,38])*.62*np.clip(ru,0,1)*(.6+.5*(1-v))[...,None]
# salt that ran down, and old wet
salt=np.clip((runs-.60)/.4,0,1)*np.clip(1-v*1.3,0,1); base+=(np.array([150,170,165])*.30)*salt[...,None]
wet=np.clip((noise(W,H,300,4,2)-.66)/.34,0,1)*np.clip(v*3,0,1)*(v<.72); base*=(1-.30*wet)[...,None]
# deck edge catches the light
edge=np.exp(-((Y-deck-5)/5.)**2); base=base*(1-.7*edge[...,None])+np.array([226,226,200])*.7*(edge*(1.05-.4*u))[...,None]
a=np.clip((Y-deck)/1.6+.5,0,1)*np.clip((keel-Y)/26.,0,1)
im=Image.fromarray(np.dstack([np.clip(base,0,255),a*255]).astype('uint8'),'RGBA')
# rail and cleats, against the light
o=Image.new('RGBA',(W,H),(0,0,0,0)); g=ImageDraw.Draw(o); c=(28,44,50,255); l=(170,186,178,255)
for x in range(-30,W,118):
    y=P(x,0); g.line((x,y+4,x,y-50),fill=c,width=6); g.line((x-2,y+2,x-2,y-50),fill=l,width=2)
for s in (50,27):
    pts=[(x,P(x,0)-s) for x in range(0,W+1,8)]; g.line(pts,fill=c,width=5); g.line([(x,y-1.5) for x,y in pts],fill=l,width=2)
o=o.filter(ImageFilter.GaussianBlur(.6)); o.alpha_composite(im); o.resize((2000,533),Image.LANCZOS).save(sys.argv[1],quality=72,method=6)
