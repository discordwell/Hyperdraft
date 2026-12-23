import sys,glob
from PIL import Image, ImageDraw
# grid.py DIR out.jpg cols width [x0 y0 x1 y1 of the crop, in pixels] [--from i] [--to j] [--every k]
a=[x for x in sys.argv[1:] if not x.startswith('--')]; o={x.split('=')[0]:int(x.split('=')[1]) for x in sys.argv[1:] if x.startswith('--')}
fs=sorted(glob.glob(a[0]+'/*.jpg'))[o.get('--from',0):o.get('--to',999):o.get('--every',1)]
cols,w=int(a[2]),int(a[3]); crop=tuple(map(int,a[4:8])) if len(a)>=8 else None
ims=[]
for f in fs:
    i=Image.open(f).convert('RGB'); i=i.crop(crop) if crop else i; ims.append((f,i.resize((w,round(i.height*w/i.width)))))
h=ims[0][1].height; rows=-(-len(ims)//cols); S=Image.new('RGB',(cols*(w+4),rows*(h+4)))
for k,(f,i) in enumerate(ims):
    x,y=(k%cols)*(w+4),(k//cols)*(h+4); S.paste(i,(x,y)); ImageDraw.Draw(S).text((x+4,y+4),f[-7:-4],fill='yellow')
S.save(a[1],quality=85); print(S.size,len(ims))
