import os,sys,json
from PIL import Image, ImageDraw, ImageChops
D='/tmp/dp/hulls/'; J=json.load(open(D+'hulls.json')); names=sys.argv[2:] or list(J); S=(600,330); N=12
for k in range(0,len(names),N):
    b=names[k:k+N]; o=Image.new('RGB',(S[0]*3,S[1]*((len(b)+2)//3)),(60,140,140))
    for i,f in enumerate(b):
        im=Image.open(D+f+'.webp'); r=im.convert('RGB')
        for _ in range(2): r=ImageChops.screen(r,r)
        r.putalpha(im.getchannel('A')); im=r; im.thumbnail((S[0]-14,S[1]-24)); x,y=(i%3)*S[0]+5,(i//3)*S[1]+20
        o.paste(im,(x,y),im); d=ImageDraw.Draw(o); d.text((x,y-16),f'{f} {J[f]}',fill='yellow')
        for v,c in ((J[f]['mid'],'red'),(J[f]['line'],'white')):
            if v is not None: d.line((x,y+v*im.size[1],x+30,y+v*im.size[1]),fill=c)
    o.save(f'{sys.argv[1]}{k//N}.jpg',quality=84)
