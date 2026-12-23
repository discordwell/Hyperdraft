import sys,glob
from PIL import Image, ImageDraw
for g in sys.argv[1:]:
    fs=sorted(glob.glob(f'c/{g}-*.jpg')); 
    if not fs: continue
    o=Image.new('RGB',(1980,425*((len(fs)+2)//3)))
    for i,f in enumerate(fs):
        im=Image.open(f).convert('RGB').resize((655,410)); d=ImageDraw.Draw(im); d.rectangle((0,390,320,410),fill='white'); d.text((4,393),f,fill='black'); o.paste(im,((i%3)*660,(i//3)*425))
    o.save(f'con-{g}.jpg',quality=85); print(g,len(fs))
