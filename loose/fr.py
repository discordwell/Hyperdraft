"""fr.py film out ms... : whole frames near those ms, side by side in 2 cols"""
import sys,json
from PIL import Image,ImageDraw
n,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]); ms=list(map(int,sys.argv[4:])); d=f'~/lab/mc-polish/out/{n}'; f=json.load(open(d+'/film.json'))['frames']
ims=[min(f,key=lambda x:abs(x[0]-m)) for m in ms]; W,H=Image.open(d+'/'+ims[0][1]).size
o=Image.new('RGB',(cols*(W+4),-(-len(ims)//cols)*(H+14)),'white'); dr=ImageDraw.Draw(o)
for k,(t,p,*_) in enumerate(ims):
    x,y=(k%cols)*(W+4),(k//cols)*(H+14); o.paste(Image.open(d+'/'+p),(x,y)); dr.text((x,y+H),str(t),fill='black')
o.save(out,quality=90); print(o.size)
