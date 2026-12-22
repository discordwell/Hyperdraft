from PIL import Image, ImageDraw
import glob,os
fs=sorted(glob.glob('~/wt/depths/frontend/src/table/games/depths/hulls/*.webp'))
C=7;W=270;H=170
o=Image.new('RGB',(C*W,((len(fs)+C-1)//C)*H),(38,100,108)); d=ImageDraw.Draw(o)
for i,f in enumerate(fs):
    h=Image.open(f).convert('RGBA'); h.thumbnail((W-10,H-22)); x,y=(i%C)*W,(i//C)*H
    o.paste(h,(x+5,y+16),h); d.text((x+6,y+2),os.path.basename(f)[:-5],fill='white')
o.save('/tmp/dp/allh.jpg')
