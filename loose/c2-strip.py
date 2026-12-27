# strip.py <film dir with film.json+frames> <mark> <from ms> <to ms> <n> <out> [crop x0 y0 x1 y1 in 0..1] : big pictures
import sys,json
from PIL import Image, ImageDraw
d,m,a,b,n,out=sys.argv[1:7]; m=int(m);a=float(a);b=float(b);n=int(n)
crop=[float(x) for x in sys.argv[7:11]] or None
F=json.load(open(d+'/film.json')); t0=F['marks'][m]['ms']
fr=[(t-t0,f) for t,f in F['frames'] if a<=t-t0<=b]
if len(fr)>n: fr=[fr[round(i*(len(fr)-1)/(n-1))] for i in range(n)]
ims=[]
for t,f in fr:
    im=Image.open(d+'/'+f).convert('RGB'); im=im.resize((864,round(im.height*864/im.width))) if im.width>864 else im
    if crop: im=im.crop((int(crop[0]*im.width),int(crop[1]*im.height),int(crop[2]*im.width),int(crop[3]*im.height)))
    ims.append((t,im))
w,h=ims[0][1].size; cols=max(1,min(len(ims),int(1750//(w+4)) or 1)) ; rows=-(-len(ims)//cols)
S=Image.new('RGB',(cols*(w+4),rows*(h+18)),'white');D=ImageDraw.Draw(S)
for k,(t,im) in enumerate(ims):
    x,y=(k%cols)*(w+4),(k//cols)*(h+18);S.paste(im,(x,y+16));D.text((x+2,y+2),f"{F['marks'][m]['say'][:60]}  {t:.0f} ms  "+' '.join(s['name'] for s in F['sounds'] if t<=s['ms']-t0<(ims and (fr[k+1][0] if k+1<len(fr) else t+90))),fill='#a00000')
S.save(out,quality=82);print(S.size,len(ims))
