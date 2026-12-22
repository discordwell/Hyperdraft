import sys,json,numpy as np
from PIL import Image
pre,meta,out=sys.argv[1:4]
M=json.loads(meta);tint=json.loads(sys.argv[4])
L=lambda p:np.asarray(Image.open(p)).astype(float)/255
alb=L(pre+'-alb.jpg')**2.2
s=np.zeros(alb.shape)
for g,(r,gg,b) in enumerate(tint):
    e=(L(f'{pre}-l{g}.jpg')**2.2*M['max'][g])[...,None]
    s+=e*np.array([r,gg,b])
c=s*alb
c=c*(1+c/9)/(1+c)*1.25
Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype('uint8')).save(out,quality=92)
