import sys,os,glob
from PIL import Image,ImageDraw,ImageFont
from concurrent.futures import ProcessPoolExecutor
root='~/pictures/frontend/public/scp-art'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
def sheet(a):
    name,fs=a
    S=196;C=10;R=(len(fs)+C-1)//C
    im=Image.new('RGB',(C*S,R*(S+14)),'white');d=ImageDraw.Draw(im)
    for i,f in enumerate(fs):
        try:t=Image.open(f).convert('RGB').resize((S-4,S-4))
        except Exception as e: print(f,e);continue
        x,y=i%C*S,i//C*(S+14);im.paste(t,(x+2,y));d.text((x+2,y+S-4),os.path.basename(f)[:-4][-32:],fill='black',font=F)
    im.save(name,quality=82)
jobs=[]
for s in ['core','goi','kbo','oar','eth','acw','mnr','szb','foundations_beyond']:
    fs=sorted(glob.glob(f'{root}/{s}/*.png'))
    for k in range(0,len(fs),50): jobs.append((f'{s}-{k//50}.jpg',fs[k:k+50]))
with ProcessPoolExecutor(4) as p: list(p.map(sheet,jobs))
print([j[0] for j in jobs])
