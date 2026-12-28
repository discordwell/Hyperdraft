#!/usr/bin/env python3
"""pen-note.py FONT IN OUT : the pen note on the last page of his file (`whole.scene.a3-end-page.webp`). IN is the painting without it,
FONT Reenie Beanie (OFL, github.com/google/fonts, ofl/reeniebeanie). Red ballpoint, another hand than the pencil's, under KETER and at
an angle, and scratched out again with a black one, so that it can still be read. Nothing else of the painting is touched."""
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
# 2026-12-27, the owner's exact words: "someone has written "redesignate to Apollyon?" in pen under Keter and then scratched it out,
# kinda underneath and at an angle". It stays through any new look of the page.
SAYS='redesignate to Apollyon?'
K=4; START=(934,496); TURN=-11.4; SIZE=43; TALL=1.2; PRESS=.62   # a narrow, high hand that presses
im=Image.open(sys.argv[2]).convert('RGB'); W,H=im.size; rng=random.Random(5)
f=ImageFont.truetype(sys.argv[1],SIZE*K)
sheet=Image.new('L',(760*K,130*K),0); x,y=20*K,86*K
for ch in SAYS:
    g=Image.new('L',(80*K,130*K),0); ImageDraw.Draw(g).text((20*K,y),ch,font=f,fill=255,anchor='ls',stroke_width=round(PRESS*K),stroke_fill=255)
    g=g.rotate(rng.uniform(-2.2,2.2),Image.BICUBIC,center=(20*K,y)); dy=round(rng.uniform(-1.1,1.1)*K)
    sheet.paste(255,(round(x)-20*K,dy),g); x+=f.getlength(ch)*(1.0 if ch!=' ' else .8)+rng.uniform(-.4,.5)*K
wide=(x-20*K)/K
sheet=sheet.transform(sheet.size,Image.AFFINE,(1,0,0,0,1/TALL,y-y/TALL),Image.BICUBIC)
# the ink of a ballpoint: uneven, thin in places
n=Image.fromarray((np.random.default_rng(2).random((sheet.height//(3*K),sheet.width//(3*K)))*255).astype('uint8')).resize(sheet.size,Image.BICUBIC)
ink=np.asarray(sheet,float)*(.80+.20*np.asarray(n,float)/255); sheet=Image.fromarray(np.clip(ink*1.12,0,255).astype('uint8'))
def laid(s,at):
    """A sheet with its point (20,86) at `at`, turned, on the painting's size."""
    big=Image.new('L',(W*K//2,H*K//2),0); a=math.radians(-TURN); c,si=math.cos(a),math.sin(a)
    # output (u,v) in half-K px -> sheet px
    k=K/2; ox,oy=at[0]*k,at[1]*k; q=2.0
    m=(c*q,-si*q,20*K-(c*q*ox-si*q*oy), si*q,c*q,86*K-(si*q*ox+c*q*oy))
    return s.transform(big.size,Image.AFFINE,m,Image.BICUBIC).resize((W,H),Image.LANCZOS)
note=laid(sheet,START)
# scratched out: three quick strokes to and fro through it with a black ballpoint, in one go, so that it can still be read
s=Image.new('L',sheet.size,0); d=ImageDraw.Draw(s)
def curve(p,n=30):
    out=[]
    for i in range(len(p)-1):
        a,b,c2,e=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for j in range(n):
            t=j/n; out.append(tuple(.5*((2*b[q])+(-a[q]+c2[q])*t+(2*a[q]-5*b[q]+4*c2[q]-e[q])*t*t+(-a[q]+3*b[q]-3*c2[q]+e[q])*t**3)*K for q in (0,1)))
    return out
R=wide+20
there=[(6,77),(R*.35,73),(R*.7,77),(R+16,69)]
back=[(R+20,75)]; x=R+4.; up=True
while x>16: back.append((x,66 if up else 88)); x-=16 if up else 10; up=not up
d.line(curve(there),fill=245,width=round(1.8*K),joint='curve')
d.line(curve([there[-1],*back,(8,74),(4,84)],16),fill=150,width=round(1.05*K),joint='curve')
stroke=laid(s,START)
a=np.asarray(im,float); 
for mask,color,much in ((note,(150,22,34),.93),(stroke,(28,26,30),.80)):
    m=np.asarray(mask,float)[...,None]/255*much; ink=a*np.array(color)/235; a=a*(1-m)+np.minimum(ink,a)*m
out=Image.fromarray(np.clip(a,0,255).astype('uint8')); out.save(sys.argv[3],**({'quality':92,'method':6} if sys.argv[3].endswith('webp') else {}))
