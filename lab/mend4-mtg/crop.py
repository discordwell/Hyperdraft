# crop.py <out> <from> <to> <every> <cols> <x0> <y0> <x1> <y1> (fractions) : a part of the picture, close up, into /tmp/<out>-crop.jpg
import json,sys,glob,os
from PIL import Image,ImageDraw
o=sys.argv[1]; a,b,ev,cols=map(int,sys.argv[2:6]); X0,Y0,X1,Y1=map(float,sys.argv[6:10])
d=sorted(glob.glob(os.path.expanduser(f'~/lab/mend4-mtg/out/{o}/shots/*')))[0]; f=json.load(open(d+'/film.json')); fr=f['frames']; pics=[]; last=None
for t in range(a,b,ev):
    p=[x for x in fr if x[0]<=t+ev-1] or fr[:1]
    if p[-1][1]==last: continue
    last=p[-1][1]; pics.append((p[-1][0],last))
ims=[]
for t,p in pics:
    im=Image.open(d+'/'+p); W,H=im.size; im=im.crop((int(X0*W),int(Y0*H),int(X1*W),int(Y1*H))); ims.append((t,im))
w=int(1960/cols); h=int(w*ims[0][1].height/ims[0][1].width); rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(cols*w,rows*(h+12)))
for i,(t,im) in enumerate(ims):
    x,y=(i%cols)*w,(i//cols)*(h+12); S.paste(im.resize((w,h)),(x,y+12)); ImageDraw.Draw(S).text((x+2,y),str(t),fill='yellow')
S.save(f'/tmp/{o}-crop.jpg',quality=85); print(len(ims), S.size)
