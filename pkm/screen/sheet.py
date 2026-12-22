import json
from PIL import Image, ImageDraw
p=json.load(open('/tmp/pkm/screen/printings.json'))
items=list(p.items())
def sheet(items,out,w=170,cols=10):
    h=int(w*1.396); rows=(len(items)+cols-1)//cols
    im=Image.new('RGB',(cols*w,rows*(h+14)),'#222'); d=ImageDraw.Draw(im)
    for k,(n,i) in enumerate(items):
        c=Image.open(f'/tmp/pkm/screen/scans/{i}.webp').convert('RGB').resize((w,h))
        im.paste(c,((k%cols)*w,(k//cols)*(h+14))); d.text(((k%cols)*w+2,(k//cols)*(h+14)+h),n[:26],fill='white')
    im.save(out,quality=88)
sheet(items[:40],'/tmp/pkm/screen/s1.jpg'); sheet(items[40:],'/tmp/pkm/screen/s2.jpg')
print(Image.open('/tmp/pkm/screen/scans/sv3-223.webp').size)
