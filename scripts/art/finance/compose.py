import sys, numpy as np
from PIL import Image
def load(p):
    b=open(p,'rb').read(); w,h=np.frombuffer(b[:8],'<i4'); a=np.frombuffer(b[8:],'<f4').reshape(h,w,7); return a[...,:3],a[...,3:6],a[...,6]
def tone(x):
    x=np.maximum(x,0)*1.06; x=np.where(x>0.72, 0.72+0.42*(1-np.exp(-(x-0.72)/0.42)), x); x=np.clip(x,0,1)
    return np.where(x<=0.0031308,12.92*x,1.055*x**(1/2.4)-0.055)
def pics(p):
    f,k,a=load(p); s=np.maximum(a,1e-4)[...,None]; full=tone((f+k)/s); fill=tone(f/s)
    mk=lambda c: Image.fromarray((np.dstack([c,a])*255+0.5).clip(0,255).astype('uint8'),'RGBA')
    return mk(full),mk(fill)
if __name__=='__main__':
    ims=[]
    for p in sys.argv[2:]:
        for im in pics(p)[:1]:
            bg=Image.new('RGBA',im.size,(196,206,228,255)); bg.alpha_composite(im); ims.append(bg.convert('RGB'))
    n=int(len(ims)**.5+.999); n=max(n,2); W=max(i.width for i in ims);H=max(i.height for i in ims); sh=Image.new('RGB',(W*n,H*((len(ims)+n-1)//n)),(196,206,228))
    for i,im in enumerate(ims): sh.paste(im,((i%n)*W,(i//n)*H))
    sh.save(sys.argv[1])
