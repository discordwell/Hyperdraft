import json,re,sys
from PIL import Image, ImageDraw
B='~/pictures/assets/card_art/beyond/'
import os
o=json.load(open(os.environ.get('OL') or '~/wt/hearthstone/frontend/src/table/games/hearthstone/glass/outlines.json'))
out,S,cols,*names=sys.argv[1:]; S=int(S); cols=int(cols)
def polys(d):
    for sub in re.findall(r'M([^MZ]*)Z?',d):
        n=list(map(float,re.findall(r'-?[\d.]+',sub))); yield list(zip(n[::2],n[1::2]))
rows=-(-len(names)//cols); W=Image.new('RGB',(S*cols,S*rows),'#222')
for i,a in enumerate(names):
    im=Image.open(B+a+'.png').convert('RGB').resize((S-4,S-4)); d=ImageDraw.Draw(im,'RGBA'); k=(S-4)/1000
    v=o.get(a.split('/')[1])
    if v:
        for p in polys(v['d']):
            if len(p)>2: d.line([(x*k,y*k) for x,y in p+[p[0]]],fill=(255,0,255,255),width=2)
        x,y=v['at']; wide=930*160/208; x0=min(max(x-wide/2,0),1000-wide); y0=min(max(y-930*.36,0),70)
        d.rectangle([x0*k,y0*k,(x0+wide)*k,(y0+930)*k],outline=(0,255,255,255),width=2); d.ellipse([x*k-5,y*k-5,x*k+5,y*k+5],fill=(0,255,255,255))
    d.text((4,4),a+('' if v else '  NO OUTLINE'),fill='white')
    W.paste(im,((i%cols)*S,(i//cols)*S))
W.save(out,quality=86)
