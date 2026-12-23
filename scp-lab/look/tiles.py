import sys
from PIL import Image, ImageDraw
out, cols, w, *files = sys.argv[1:]
cols, w = int(cols), int(w); ims=[Image.open(f).convert('RGB') for f in files]; h=round(ims[0].height*w/ims[0].width)
S=Image.new('RGB',(cols*(w+6), -(-len(ims)//cols)*(h+20)),'white'); D=ImageDraw.Draw(S)
for i,(im,f) in enumerate(zip(ims,files)):
    x,y=(i%cols)*(w+6),(i//cols)*(h+20); S.paste(im.resize((w,h)),(x,y)); D.text((x+2,y+h+3),'/'.join(f.split('/')[-2:]),fill='black')
S.save(out,quality=84)
