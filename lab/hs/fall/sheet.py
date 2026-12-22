import sys
from PIL import Image, ImageDraw
out, w, cols, *files = sys.argv[1:]; w=int(w); cols=int(cols)
ims=[Image.open(f).convert('RGB') for f in files]; h=int(ims[0].height*w/ims[0].width)
rows=-(-len(ims)//cols); S=Image.new('RGB',(cols*w,rows*h))
for i,(f,im) in enumerate(zip(files,ims)):
    S.paste(im.resize((w,h)),((i%cols)*w,(i//cols)*h)); ImageDraw.Draw(S).text(((i%cols)*w+6,(i//cols)*h+4),f.split('-')[-1],fill='#f0f')
S.save(out)
