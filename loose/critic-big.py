#!/usr/bin/env python3
"""big.py <film dir> <from ms> <to ms> <out.jpg> [cols=3] [w=560] [every=70]  raw frames by film time, larger, with sounds"""
import json,sys
from PIL import Image,ImageDraw,ImageFont,ImageChops
d,a,b,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
cols=int(sys.argv[5]) if len(sys.argv)>5 else 3; w=int(sys.argv[6]) if len(sys.argv)>6 else 560; every=int(sys.argv[7]) if len(sys.argv)>7 else 70
F=json.load(open(f'{d}/film.json')); font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
p=[];last=-1e9;small=None
for t,f in F['frames']:
    if not a<=t<b or t-last<every: continue
    im=Image.open(f'{d}/{f}').convert('RGB'); s=im.resize((im.width//6,im.height//6)).convert('L')
    if small is not None and s.size==small.size and max(ImageChops.difference(s,small).getextrema())<10: continue
    p.append((t,im));last=t;small=s
p=p[:cols*8]; h=round(p[0][1].height*w/p[0][1].width); rows=-(-len(p)//cols)
S=Image.new('RGB',(cols*(w+6),rows*(h+22)),'white');D=ImageDraw.Draw(S)
for k,(t,im) in enumerate(p):
    x,y=(k%cols)*(w+6),(k//cols)*(h+22); S.paste(im.resize((w,h)),(x,y)); u=p[k+1][0] if k+1<len(p) else b
    D.text((x+2,y+h+2),f"{t:.0f}",fill='black',font=font); D.text((x+70,y+h+2),' '.join(f"{s['name']}@{s['ms']:.0f}" for s in F['sounds'] if t<=s['ms']<u)[:60],fill='#b00020',font=font)
S.save(out,quality=82); print(out,S.size,len(p))
