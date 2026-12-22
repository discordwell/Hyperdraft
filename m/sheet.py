import sys,glob
from PIL import Image
pre,out,cols,w,*rng=sys.argv[1:]; cols=int(cols); w=int(w)
f=sorted(glob.glob(f'/tmp/m/shots/{pre}-[0-9]*.jpg')); a,b,s=[int(x) for x in rng[:3]] if rng else (0,len(f),max(1,len(f)//16))
f=f[a:b:s]; ims=[Image.open(x) for x in f]
crop=[float(x) for x in rng[3:7]] if len(rng)>6 else [0,0,1,1]
ims=[i.crop((int(i.width*crop[0]),int(i.height*crop[1]),int(i.width*crop[2]),int(i.height*crop[3]))) for i in ims]
h=int(ims[0].height*w/ims[0].width); rows=-(-len(ims)//cols)
o=Image.new('RGB',(cols*(w+4),rows*(h+4)))
for n,i in enumerate(ims): o.paste(i.resize((w,h)),((n%cols)*(w+4),(n//cols)*(h+4)))
o.save(out,quality=85); print(o.size,len(ims))
