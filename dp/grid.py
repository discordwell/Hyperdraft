import sys
from PIL import Image, ImageDraw, ImageEnhance
A='~/pictures/assets/card_art/depths/submarine_fleet/'
names=sys.argv[2:]; S=900
o=Image.new('RGB',(S*len(names),S))
for i,n in enumerate(names):
    im=Image.open(A+n+'.png').convert('RGB').resize((S,S)); im=ImageEnhance.Brightness(im).enhance(2.3)
    d=ImageDraw.Draw(im)
    for k in range(0,1000,50):
        p=k*S//1000; c=(255,255,0) if k%100==0 else (90,110,110)
        d.line((p,0,p,S),fill=c if k%100==0 else c,width=1); d.line((0,p,S,p),fill=c,width=1)
        if k%100==0: d.text((p+2,1),str(k),fill='white'); d.text((1,p+1),str(k),fill='white')
    d.text((400,14),n,fill='red'); o.paste(im,(i*S,0))
o.save(sys.argv[1],quality=80)
