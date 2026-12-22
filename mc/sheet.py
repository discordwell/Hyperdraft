import sys,glob,os
from PIL import Image,ImageDraw
src=os.path.expanduser('~/pictures/assets/card_art/minecraft')
f=sorted(glob.glob(src+'/*.png'))
n=54; w=170
for s in range(0,len(f),n):
    part=f[s:s+n]; cols=9; rows=(len(part)+cols-1)//cols
    im=Image.new('RGB',(cols*w,rows*(w+14)),'white'); d=ImageDraw.Draw(im)
    for i,p in enumerate(part):
        t=Image.open(p).convert('RGB').resize((w,w))
        x,y=(i%cols)*w,(i//cols)*(w+14); im.paste(t,(x,y)); d.text((x+2,y+w),os.path.basename(p)[:-4][:28],fill='black')
    im.save(f'/tmp/mc/sheet{s//n}.jpg',quality=85)
