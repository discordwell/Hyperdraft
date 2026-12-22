"""figs.py out.jpg id... : baked figure, shadow, ghost over a wall-coloured ground"""
import sys,os
from PIL import Image,ImageDraw
F=os.path.expanduser('~/wt/kin/frontend/src/table/games/kindling/figures/'); out,*ids=sys.argv[1:]
H=230; cols=8; rows=(len(ids)+cols-1)//cols; S=Image.new('RGB',(cols*230,rows*(H+14)),'#8a8f78'); d=ImageDraw.Draw(S)
for i,n in enumerate(ids):
    x,y=i%cols*230,i//cols*(H+14)
    base,kind=(n.split(':')+['fig'])[:2]
    p=F+base+{'fig':'','shadow':'.shadow','ghost':'.ghost'}[kind]+'.webp'
    if not os.path.exists(p): continue
    im=Image.open(p).convert('RGBA'); im.thumbnail((228,H)); S.paste(im,(x,y+H-im.height),im); d.text((x+2,y+H),n,fill='white')
S.save(out,quality=88)
