"""comp.py model out.jpg id... : cut figures over a pinkish-grey ground with a grid of tenths"""
import sys, json, os
from PIL import Image, ImageDraw
m,out=sys.argv[1:3]; ids=sys.argv[3:]; c=json.load(open('cards.json')); H=os.path.expanduser('~/pictures/assets/card_art/')
cell=250; cols=7; rows=(len(ids)+cols-1)//cols; S=Image.new('RGB',(cols*cell,rows*(cell+14)),'#c9bfa8'); d=ImageDraw.Draw(S)
for i,n in enumerate(ids):
    x,y=i%cols*cell,i//cols*(cell+14); p=f'alpha/{m}/{n}.png'
    if not os.path.exists(p): continue
    im=Image.open(H+c[n]['art'][5:]).convert('RGB'); im.putalpha(Image.open(p).resize(im.size)); im=im.resize((cell-2,cell-2)); S.paste(im,(x,y),im); d.rectangle((x,y,x+cell-2,y+cell-2),outline='#8a7')
    d.text((x+3,y+cell-2),n,fill='black')
S.save(out,quality=86)
