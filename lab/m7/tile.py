"""tile.py <film> fromMs toMs cols width [x0 y0 x1 y1] -> out/z.jpg : every picture of a real film between two moments, with its time"""
import sys,json
from PIL import Image,ImageDraw
d=f'~/lab/m7/out/shots/{sys.argv[1]}'; f=json.load(open(d+'/film.json')); a,b,c,w=map(int,sys.argv[2:6]); box=list(map(float,sys.argv[6:10])) or [0,0,1,1]
fs=[(t,p) for t,p in f['frames'] if a<=t<=b]; out=None
for i,(t,p) in enumerate(fs):
    m=Image.open(f'{d}/{p}'); W,H=m.size; m=m.crop((int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H))); m=m.resize((w,int(m.height*w/m.width)))
    if out is None: out=Image.new('RGB',(c*w,-(-len(fs)//c)*m.height)); h=m.height
    ImageDraw.Draw(m).text((3,2),str(t),fill=(255,0,0)); out.paste(m,(i%c*w,i//c*h))
out.save('~/lab/m7/out/z.jpg',quality=80); print(len(fs),'pictures',[ (s['ms'],s['name']) for s in f['sounds'] if a<=s['ms']<=b], [(m['ms'],m['say']) for m in f['marks']])
