"""rows.py <film> <out.jpg> <from> <to> [n] [cols] [w]"""
import json,sys
from PIL import Image, ImageDraw
d='~/lab/clankers17/out/'+sys.argv[1]; F=json.load(open(d+'/film.json')); a,b=int(sys.argv[3]),int(sys.argv[4]); n=int(sys.argv[5]) if len(sys.argv)>5 else 12; cols=int(sys.argv[6]) if len(sys.argv)>6 else 4; w=int(sys.argv[7]) if len(sys.argv)>7 else 480
fr=[f for f in F['frames'] if a<=f[0]<=b]; k=max(1,-(-len(fr)//n)); fr=fr[::k]
ims=[Image.open(f'{d}/{f[1]}') for f in fr]; h=int(ims[0].height*w/ims[0].width); S=Image.new('RGB',(w*cols,h*-(-len(ims)//cols))); D=ImageDraw.Draw(S)
for i,m in enumerate(ims): S.paste(m.resize((w,h)),((i%cols)*w,(i//cols)*h)); D.text(((i%cols)*w+4,(i//cols)*h+2),str(fr[i][0]),fill='red')
S.save(sys.argv[2],quality=85); print([(s['ms'],s['name']) for s in F['sounds'] if a-300<=s['ms']<=b+300])
