import sys
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ims=[(f,Image.open(f).convert('RGB')) for f in sys.argv[4:]]
ims=[(f,i.resize((w,int(i.height*w/i.width)))) for f,i in ims]
h=max(i.height for _,i in ims)+16
rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(cols*w,rows*h),'white'); d=ImageDraw.Draw(s)
for n,(f,i) in enumerate(ims):
    x,y=(n%cols)*w,(n//cols)*h; s.paste(i,(x,y+16)); d.text((x+4,y+2),f.split('/')[-1][:-4],fill='black')
s.save(out,quality=85)
