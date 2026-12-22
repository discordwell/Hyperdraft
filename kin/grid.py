import sys, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0,'scripts/kindling'); sys.path.insert(0,'.')
ids=sys.argv[2:]; out=sys.argv[1]; sys.argv=['x']
import figures as F
from pathlib import Path
P=260; S=.42; cols=3
ims=[]
for id in ids:
    c=F.BOOK.cards[id]
    rgb=np.asarray(Image.open(Path.home()/'pictures/assets/card_art'/c.art.removeprefix('card/')).convert('RGB').resize((1254,1254)))
    model,lo,hi=F.FROM.get(id,('birefnet-general-lite',.3,.8)); a=np.zeros((1254,1254))
    for m in model.split('+'): a=np.maximum(a,np.asarray(Image.open(f'/tmp/kin/screen/alpha/{m}/{id}.png').convert('L').resize((1254,1254)),float)/255)
    a=F.ramp(a,lo,hi); h=F.HAND.get(id,{})
    for p in h.get('is',[]): a=np.maximum(a,F.poly(p,blur=1.6))
    for p in h.get('not',[]): a=a*(1-F.poly(p))
    a=F.biggest(a,h.get('keep',1))
    n=1254+2*P; big=np.full((n,n,3),200.); big[P:P+1254,P:P+1254]=rgb*a[...,None]+np.array([225,220,200])*(1-a[...,None])
    im=Image.fromarray(big.astype('uint8')).resize((int(n*S),int(n*S)),Image.LANCZOS); d=ImageDraw.Draw(im)
    for v in range(-200,1500,100):
        q=(v+P)*S; col=(255,0,0) if v in(0,) else (90,90,90)
        d.line([(q,0),(q,im.height)],fill=col); d.line([(0,q),(im.width,q)],fill=col)
        if v%200==0: d.text((q+1,1),str(v),fill=(0,0,200)); d.text((1,q+1),str(v),fill=(0,0,200))
    d.text((60,20),id,fill=(200,0,0)); ims.append(im)
w=ims[0].width; r=(len(ims)+cols-1)//cols; s=Image.new('RGB',(w*cols,w*r))
for i,m in enumerate(ims): s.paste(m,((i%cols)*w,(i//cols)*w))
s.save(out,quality=88); print(s.size)
