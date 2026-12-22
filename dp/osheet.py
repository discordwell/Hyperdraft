import json
from PIL import Image
D='/tmp/dp/out/'; J=json.load(open(D+'hulls/hulls.json')); o=Image.new('RGB',(1800,1500),(40,110,118)); x=y=0; row=0
for k,m in J.items():
    im=Image.open(D+f'hulls/{k}.webp'); w=round(230*m['long']); h=round(im.size[1]*w/im.size[0]); im=im.resize((w,h),Image.LANCZOS)
    if x+w>1790: x=0; y+=row+8; row=0
    o.paste(im,(x,y),im); x+=w+10; row=max(row,h)
y+=row+10; x=0
for k in ('torpedo','glass','gauge'):
    im=Image.open(D+k+'.webp').convert('RGBA'); im.thumbnail((220,220)); o.paste(im,(x,y),im); x+=230
for k in ('sky','waves','bed'):
    im=Image.open(D+k+'.webp').convert('RGBA'); im.thumbnail((340,200)); o.paste(im,(x,y),im); x+=350
o.save('/tmp/dp/os.jpg',quality=85)
