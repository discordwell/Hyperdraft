# strip.py <scene-size> from to every cols k [x0 y0 x1 y1] -> out/z.jpg
import sys,glob
from PIL import Image,ImageDraw
n,a,b,e,c=sys.argv[1],*map(int,sys.argv[2:6]); k=float(sys.argv[6]); box=list(map(float,sys.argv[7:11])) or [0,0,1,1]
fs=sorted(glob.glob(f'~/lab/m7/out/shots/{n}/*.jpg')); pick=list(range(a,min(b,len(fs)),e)); out=None
for i,f in enumerate(pick):
    im=Image.open(fs[f]).convert('RGB'); W,H=im.size; im=im.crop((int(W*box[0]),int(H*box[1]),int(W*box[2]),int(H*box[3]))); im=im.resize((int(im.width*k),int(im.height*k)))
    if out is None: out=Image.new('RGB',(im.width*c,im.height*((len(pick)+c-1)//c)))
    p=((i%c)*im.width,(i//c)*im.height); out.paste(im,p); ImageDraw.Draw(out).text((p[0]+4,p[1]+2),str(f),fill='yellow')
out.save('~/lab/m7/out/z.jpg',quality=88); print(out.size)
