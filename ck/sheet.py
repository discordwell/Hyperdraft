import sys,glob,os
from PIL import Image, ImageDraw
from concurrent.futures import ThreadPoolExecutor
src=os.path.expanduser('~/pictures/frontend/public/clankers-art/CLAN')
fs=sorted(glob.glob(src+'/*.png'))
print(len(fs), Image.open(fs[0]).size)
W=230
def th(f):
    im=Image.open(f).convert('RGB'); im.thumbnail((W,W)); return im
with ThreadPoolExecutor(6) as p: ims=list(p.map(th,fs))
per=35
for s in range(0,len(fs),per):
    cols=7; rows=5
    sh=Image.new('RGB',(cols*W,rows*(W+14)),'white'); d=ImageDraw.Draw(sh)
    for i,(f,im) in enumerate(zip(fs[s:s+per],ims[s:s+per])):
        x=i%cols*W; y=i//cols*(W+14); sh.paste(im,(x,y+14)); d.text((x+3,y+1),os.path.basename(f)[:-4],fill='black')
    sh.save(f'sheet{s//per}.jpg',quality=82)
