import numpy as np, os, sys
from PIL import Image, ImageFilter
W,H=1728,934; out='~/wt/draft/frontend/src/table/games/draft/table.webp'
def smooth(sx,sy,seed):
    r=np.random.default_rng(seed); a=r.random((max(2,int(H/sy)+2),max(2,int(W/sx)+2))).astype('float32')
    im=Image.fromarray((a*255).astype('uint8')).resize((W,H),Image.BICUBIC); return np.asarray(im,dtype='float32')/255
planks=5; ph=H/planks
yy,xx=np.mgrid[0:H,0:W].astype('float32')
grain=np.zeros((H,W),'float32'); tone=np.zeros((H,W),'float32')
for k in range(planks):
    y0,y1=int(k*ph),int(min(H,(k+1)*ph)); off=k*13+3
    warp=smooth(420,90,off)*46+smooth(150,60,off+1)*12
    rings=np.sin((yy+warp)*0.42+k*2.1)*.5+np.sin((yy+warp*1.35)*0.17+k)*.5
    fib=smooth(260,1.6,off+2)-.5; fine=smooth(60,1.0,off+3)-.5
    grain[y0:y1]=(rings*.16+fib*.62+fine*.38)[y0:y1]; tone[y0:y1]=[-.045,.03,-.015,.045,-.03][k]
base=np.array([211,203,188],'float32')
img=base[None,None]*(1+grain*.085+tone)[...,None]
for k in range(1,planks):
    y=int(k*ph); img[y-1:y+2]*=.74; img[y+2:y+4]*=1.05
light=np.zeros((H,W),'float32'); s=xx*.86+yy*.55
for a,b in ((120,470),(520,870),(1010,1360),(1410,1760)):
    light+=np.clip((s-a)/14,0,1)*np.clip((b-s)/14,0,1)
light=np.asarray(Image.fromarray((np.clip(light,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(9)),dtype='float32')/255
fall=np.clip(1.15-(xx/W)*.35-(yy/H)*.25,0,1.2)
img=img*.88+(light*fall)[...,None]*np.array([27,26,22])
img*=(1.0-.10*(((xx-W/2)/W*1.5)**2+((yy-H/2)/H*1.5)**2))[...,None]
Image.fromarray(np.clip(img,0,255).astype('uint8')).save(out,'WEBP',quality=60,method=6); print(os.path.getsize(out))
