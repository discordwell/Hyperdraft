# sky3.py: act 3's sky without the row of small blocks that hung in it at equal distances
import numpy as np; from PIL import Image, ImageFilter
D='HERE/look/yard/games/viviston/client/ink/art/'
a=np.array(Image.open(D+'sky3.a.webp').convert('RGB')).astype(float); s=a.shape[1]/1960; rng=np.random.default_rng(3)
for cx in (168,446,720,988,1251,1520,1797):
    x0,x1,y0,y1=[round(v*s) for v in (cx-30,cx+30,456,532)]
    L=a[y0:y1,x0-14:x0-2].mean(1,keepdims=True); R=a[y0:y1,x1+2:x1+14].mean(1,keepdims=True); t=np.linspace(0,1,x1-x0)[None,:,None]; k=np.ones(9)/9
    for M in (L,R):
        for c in range(3): M[:,0,c]=np.convolve(np.pad(M[:,0,c],4,'edge'),k,'valid')
    a[y0:y1,x0:x1]=L*(1-t)+R*t+rng.normal(0,.6,(y1-y0,x1-x0,1))
im=Image.fromarray(np.clip(a,0,255).astype('uint8')); im.save('sky3.png'); old=Image.open(D+'sky3-small.a.webp').size
im.save(D+'sky3.a.webp',quality=88,method=6); im.resize(old,Image.LANCZOS).save(D+'sky3-small.a.webp',quality=60,method=6); print(old)
