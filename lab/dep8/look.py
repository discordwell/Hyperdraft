#!/usr/bin/env python3
"""look.py <film dir> <mark number> [from ms] [to ms] [--n 6] [--cols 2] [--w 860] [--crop x,y,w,h in 0..1]  -> /tmp/dep-look.jpg : big pictures of one moment, evenly spread"""
import json, sys
from PIL import Image, ImageDraw
a=[x for x in sys.argv[1:]]; opt={}
i=0; pos=[]
while i<len(a):
    if a[i].startswith('--'): opt[a[i][2:]]=a[i+1]; i+=2
    else: pos.append(a[i]); i+=1
d=pos[0]; F=json.load(open(d+'/film.json')); m=F['marks'][int(pos[1])]; t0=m['ms']+int(pos[2] if len(pos)>2 else 0); t1=m['ms']+int(pos[3] if len(pos)>3 else 1500)
n=int(opt.get('n',6)); cols=int(opt.get('cols',2)); w=int(opt.get('w',860))
fr=[(t,f) for t,f in F['frames'] if t0<=t<=t1]
if len(fr)>n: fr=[fr[round(k*(len(fr)-1)/(n-1))] for k in range(n)]
ims=[]
for t,f in fr:
    im=Image.open(d+'/'+f).convert('RGB')
    if 'crop' in opt:
        x,y,ww,h=[float(v) for v in opt['crop'].split(',')]; W,H=im.size; im=im.crop((int(x*W),int(y*H),int((x+ww)*W),int((y+h)*H)))
    ims.append((t-m['ms'],im.resize((w,round(im.height*w/im.width)))))
h=ims[0][1].height; rows=-(-len(ims)//cols); S=Image.new('RGB',(cols*(w+6),rows*(h+20)+18),'white'); D=ImageDraw.Draw(S); D.text((4,3),m['say'],fill='black')
for k,(t,im) in enumerate(ims):
    x,y=(k%cols)*(w+6),18+(k//cols)*(h+20); S.paste(im,(x,y)); D.text((x+3,y+h+3),f'{t} ms  '+' '.join(f"{s['name']}@{s['ms']-m['ms']}" for s in F['sounds'] if t<=s['ms']-m['ms']<(ims[k+1][0] if k+1<len(ims) else t+200)),fill='#b00020')
S.save(opt.get('out','/tmp/dep-look.jpg'),quality=85); print(S.size)
