import sys, glob, os
from PIL import Image, ImageDraw
out, cols, size = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]
rows=(len(fs)+cols-1)//cols
im=Image.new('RGB',(cols*size,rows*(size+12)),'white'); d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    try: a=Image.open(f).convert('RGB')
    except Exception as e: continue
    a.thumbnail((size,size)); x,y=i%cols*size,i//cols*(size+12); im.paste(a,(x,y)); d.text((x+2,y+size),os.path.basename(f)[:26],fill='black')
im.save(out,quality=80)
