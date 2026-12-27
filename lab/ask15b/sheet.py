"""sheet.py game from to out: contact sheet of the cards' pictures with their names"""
import sys,os
os.environ['HYPERDRAFT_PICTURES']='~/pictures'; os.environ['HYPERDRAFT_PICTURES_MADE']='~/wt/frame/storage/pictures'
sys.path.insert(0,'~/wt/hints'); sys.path.insert(0,'~/lab/ask15b')
from src.server import pictures as P
from PIL import Image,ImageDraw,ImageOps
from lib import wiki
g,a,b,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
C=wiki('before',g)['cards'][a:b]; W,H,N=168,150,9
rows=-(-len(C)//N); S=Image.new('RGB',(W*N,(H+16)*rows),'white'); d=ImageDraw.Draw(S)
for i,c in enumerate(C):
    x,y=i%N*W,i//N*(H+16); art=(c.get('art') or '').removeprefix('/api/pic/')
    try:
        if art.startswith('/minecraft/'): f='~/wt/minecraft/frontend/public'+art
        else: w,_,n=art.partition('/'); f=P._find(w,n)
        im=Image.open(f).convert('RGB')
        if g=='pokemon': im=im.crop((0,int(im.height*.08),im.width,int(im.height*.55)))
        S.paste(ImageOps.fit(im,(W-4,H-2)),(x,y))
    except Exception as e: d.text((x+4,y+40),str(e)[:24] or 'none',fill='red')
    d.text((x+3,y+H),c['name'][:27],fill='black')
S.save(out,quality=70); print(S.size,len(C))
