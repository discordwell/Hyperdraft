# sheet2.py <dir> <out> <cols> <width> <from ms> <to ms> <every ms>  pictures of a film at even times, sounds and marks written on them
import json,sys
from PIL import Image,ImageDraw
d,out,cols,w,a,b,ev=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:8]); f=json.load(open(d+'/film.json'))
fr=f['frames']; pics=[]; last=None
for t in range(a,b,ev):
    p=[x for x in fr if x[0]<=t+ev-1] or fr[:1]; said=[s['name'] for s in f['sounds'] if t<=s['ms']<t+ev]+['*'+m['say'] for m in f['marks'] if t<=m['ms']<t+ev]
    if p[-1][1]==last and not said: continue
    last=p[-1][1]; pics.append((t,last,' '.join(said)))
im0=Image.open(d+'/'+pics[0][1]); h=int(w*im0.height/im0.width); rows=(len(pics)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*(h+12)))
for i,(t,p,s) in enumerate(pics):
    im=Image.open(d+'/'+p).resize((w,h)); x,y=(i%cols)*w,(i//cols)*(h+12); S.paste(im,(x,y+12)); ImageDraw.Draw(S).text((x+2,y),f'{t} {s}'[:w//6],fill='yellow')
S.save(out,quality=82); print(len(pics))
