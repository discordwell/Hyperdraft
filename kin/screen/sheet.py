"""sheet.py out.jpg cell cols name=path ...  : a contact sheet on a chosen ground"""
import sys, json
from pathlib import Path
from PIL import Image, ImageDraw
out,cell,cols,bg=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
items=[a.split('=',1) for a in sys.argv[5:]]
rows=(len(items)+cols-1)//cols
S=Image.new('RGB',(cols*cell,rows*(cell+14)),bg); d=ImageDraw.Draw(S)
for i,(n,p) in enumerate(items):
    x,y=i%cols*cell,i//cols*(cell+14)
    try:
        im=Image.open(p).convert('RGBA'); im.thumbnail((cell-4,cell-4)); S.paste(im,(x+(cell-im.width)//2,y+(cell-im.height)//2),im)
    except Exception as e: d.text((x+4,y+40),'missing',fill='red')
    d.text((x+3,y+cell),n,fill='black' if bg!='#222' else 'white')
S.save(out,quality=85)
