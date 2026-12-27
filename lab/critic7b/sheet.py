import sys
from PIL import Image, ImageDraw
out,w,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in fs]; h=max(int(i.height*w/i.width) for i in ims)
s=Image.new('RGB',(w*cols,(h+16)*((len(ims)+cols-1)//cols)),'black'); d=ImageDraw.Draw(s)
for n,(f,i) in enumerate(zip(fs,ims)):
    x,y=(n%cols)*w,(n//cols)*(h+16); s.paste(i.resize((w,int(i.height*w/i.width)),Image.LANCZOS),(x,y+16)); d.text((x+4,y+2),f.split('/')[-1],fill='yellow')
s.save(out,quality=85)
