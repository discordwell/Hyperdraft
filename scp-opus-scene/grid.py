import sys
from PIL import Image,ImageDraw,ImageEnhance
fs=sys.argv[2:];S=960
im=Image.new('RGB',(S*2,S*((len(fs)+1)//2)))
for i,f in enumerate(fs):
    t=Image.open(f).convert('RGB').resize((S,S));t=ImageEnhance.Brightness(t).enhance(1.9)
    d=ImageDraw.Draw(t)
    for k in range(1,20):
        c=(255,255,0) if k%2==0 else (90,120,120)
        d.line([(k*S/20,0),(k*S/20,S)],fill=c,width=1);d.line([(0,k*S/20),(S,k*S/20)],fill=c,width=1)
        if k%2==0:
            d.text((k*S/20+2,2),str(k*5),fill=(255,255,255));d.text((2,k*S/20+2),str(k*5),fill=(255,255,255))
    im.paste(t,(i%2*S,i//2*S))
im.save(sys.argv[1],quality=80)
