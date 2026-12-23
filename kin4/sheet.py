import sys, pathlib
from PIL import Image, ImageDraw
P = pathlib.Path("~/pictures/assets/card_art/beyond")
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
names = sys.argv[4:]
def find(n):
    for s in ("ravnica","kamigawa"):
        p = P/s/f"{n}.png"
        if p.exists(): return p
h = int(w*1.15)
rows = -(-len(names)//cols)
S = Image.new("RGB",(cols*w, rows*(h+14)),"#222")
d = ImageDraw.Draw(S)
for i,n in enumerate(names):
    im = Image.open(find(n)).convert("RGB")
    r = max(w/im.width, h/im.height); im = im.resize((int(im.width*r)+1,int(im.height*r)+1))
    x0=(im.width-w)//2; y0=int((im.height-h)*.28); im=im.crop((x0,y0,x0+w,y0+h))
    x,y=(i%cols)*w,(i//cols)*(h+14); S.paste(im,(x,y)); d.text((x+2,y+h+1),n[:28],fill="#fff")
S.save(out)
