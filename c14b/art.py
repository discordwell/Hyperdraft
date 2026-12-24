import re,glob,os
from PIL import Image,ImageDraw
A='~/pictures/assets/card_art/beyond/'
rows=[]
for f in sorted(glob.glob('src/cards/hearth/*.py')):
    s=open(f).read()
    for m in re.finditer(r'(minion|spell|weapon)\([A-Z]+, "([a-z_]+)", "([^"]+)"',s):
        t=s[m.end():m.end()+500]
        a=re.search(r'"([a-z0-9_]+/[a-z0-9_/]+)"',t)
        rows.append((os.path.basename(f)[:4],m[1][0],m[3],a and a[1]))
W=150;H=172;C=14
im=Image.new('RGB',(W*C,H*((len(rows)+C-1)//C)),'white');d=ImageDraw.Draw(im)
miss=0
for i,(f,k,n,a) in enumerate(rows):
    x,y=i%C*W,i//C*H
    p=None
    if a:
        for e in('.png','.jpg','.webp'):
            for b in (A,A.replace('beyond/','')):
                if os.path.exists(b+a+e): p=b+a+e
    if p:
        try: im.paste(Image.open(p).convert('RGB').resize((W-4,W-4)),(x,y))
        except Exception: miss+=1
    else: miss+=1
    d.text((x+2,y+W-2),f'{f} {n}',fill='black')
im.save('/tmp/c14b/art.jpg',quality=80);print(len(rows),miss)
