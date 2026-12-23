from PIL import Image
import os
O=os.path.expanduser('~/wt/shelf/frontend/src/shelf/pictures/'); ids=['four-dollars','beast','delve','mothlight','last-train','pelagic','only-skating','viviston']
o=Image.new('RGB',(4*525,4*335),'#888')
for i,g in enumerate(ids):
    x,y=(i%2)*1050,(i//2)*335
    for j,d in enumerate([os.environ.get('OLD',O),'new/']):
        f=d+g+'.webp'
        if os.path.exists(f):
            im=Image.open(f).convert('RGB'); o.paste(im.resize((520,int(520*im.height/im.width))),(x+j*525,y))
o.save('pair.jpg',quality=88)
