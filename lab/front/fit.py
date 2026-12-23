import json,subprocess,io,sys,glob,os
import numpy as np
from PIL import Image
S='~/wt/evening-frame/frontend/src/shelf/pictures/'
full=Image.open('/tmp/looks/mtg-turn3.png').convert('RGB'); W,H=full.size
cw=.62*W; ch=cw*10/16; true=full.crop((int(.2*W),0,int(.2*W+cw),int(ch))).resize((1040,650),Image.LANCZOS)
ph=Image.open(S+'mtg.webp').convert('RGBA'); laid=json.load(open(S+'laid.json'))['mtg']
def art(name):
    for f in glob.glob('/tmp/hd-pictures/**/*',recursive=True)+glob.glob('~/pictures/**/*',recursive=True):
        if os.path.isfile(f) and name.split('/')[-1] in f and 'face' not in f:
            try: return Image.open(f).convert('RGB')
            except Exception: pass
    raise SystemExit(name)
arts={c['art']:art(c['art']) for c in laid}
def lay(sat,br,con):
    base=Image.new('RGB',(1040,650),(143,151,163))
    for c in laid:
        p=arts[c['art']]; w=int(c['w']*1040); h=int(w*p.height/p.width); q=np.asarray(p.resize((w,h),Image.LANCZOS)).astype(float)/255
        l=(q@np.array([.213,.715,.072]))[...,None]; q=np.clip(l+(q-l)*sat,0,1); q=np.clip(q*br,0,1); q=np.clip((q-.5)*con+.5,0,1)
        q=Image.fromarray((q*255).astype('uint8')); t,r,b,le=c.get('cut',[0,0,0,0]); box=(int(le*w),int(t*h),int((1-r)*w),int((1-b)*h))
        base.paste(q.crop(box),(int(c['x']*1040-w/2)+box[0],int(c['y']*650-h/2)+box[1]))
    base=base.convert('RGBA'); base.alpha_composite(ph); return base.convert('RGB')
a=np.asarray(ph)[...,3]; T=np.asarray(true.filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(3))).astype(float)
hole=a<150
from PIL import ImageFilter
def err(im):
    d=np.abs(np.asarray(im.filter(ImageFilter.GaussianBlur(3))).astype(float)-T)[hole]; return d.mean()
res=[]
for s in (1,1.2,1.4,1.6,1.8):
    for b in (1,1.15,1.3,1.45,1.6):
        for k in (.9,1): res.append((err(lay(s,b,k)),s,b,k))
res.sort(); print('now',err(lay(1,1,1))); print(res[:4])
e,s,b,k=res[0]; o=Image.new('RGB',(3140,650)); o.paste(true,(0,0)); o.paste(lay(1,1,1),(1050,0)); o.paste(lay(s,b,k),(2100,0)); o.save('/tmp/fit.png')
