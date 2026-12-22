import numpy as np, sys
from PIL import Image
for size in ('desk','phone'):
    dusk=np.asarray(Image.open(f'{size}.dusk.webp').convert('RGB')).astype(float)/255
    for who in ('mine','theirs'):
        g=np.asarray(Image.open(f'{size}.{who}.webp').convert('RGB').resize((dusk.shape[1],dusk.shape[0]))).astype(float)/255
        g=np.minimum(g,1-dusk*0.0)
        import cv2; soft=cv2.bilateralFilter(dusk.astype('float32'),0,.12,14); soft=cv2.bilateralFilter(soft,0,.12,14).astype(float); room=np.maximum(1-soft,1e-3)
        a=np.clip((g/room).max(-1),0,1)
        a=cv2.GaussianBlur(np.clip(a*1.05,1/255,1),(0,0),6)
        c=np.clip(soft+g/a[...,None],0,1)
        out=np.dstack([c,a]); im=Image.fromarray((out*255+.5).astype('uint8'),'RGBA')
        im.save(f'{size}.{who}.webp',quality=70,alpha_quality=80,method=6)
        back=dusk*(1-a[...,None])+a[...,None]*c; Image.fromarray((np.hstack([np.minimum(1,dusk+g),back])*255).astype('uint8')).resize((1600,int(1600*dusk.shape[0]/dusk.shape[1]/2))).save(f'/tmp/kin/al-{size}-{who}.jpg'); print(size,who,'mean alpha %.2f'%a.mean(),'worst %.3f'%np.abs(back-np.minimum(1,dusk+g)).max())
