from PIL import Image, ImageDraw
import json
F='~/wt/mend2-kindling/frontend/src/table/games/kindling/figures/'
ids=['capelet','lamplighter','sparkwright','twinbough','bookdrop','webmother','judge','fenking','grandroot','threesister']
im=Image.new('RGB',(5*380,2*400),(176,160,150)); d=ImageDraw.Draw(im)
for i,n in enumerate(ids):
    p=Image.open(F+n+'.webp').convert('RGBA'); h=340; w=round(p.width*h/p.height)
    if w>370: h=round(h*370/w); w=370
    p=p.resize((w,h)); x=(i%5)*380+190-w//2; y=(i//5)*400+360-h
    im.paste(p,(x,y),p); d.text((x,(i//5)*400+372),n,fill=(0,0,0))
im.save('/tmp/kin7/grown.png')
