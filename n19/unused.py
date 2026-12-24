import sys,glob,os
from PIL import Image, ImageDraw, ImageFont
used={l.split(' | ')[6] for l in open('/tmp/nine-cards.txt').read().split('\n')[1:] if l.strip()}
B='~/pictures/assets/card_art/beyond/'
al=sorted(p[len(B):-4] for p in glob.glob(B+'*/*.png')); al=[a for a in al if a not in used]
print(len(al))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
S=150;C=12;R=7;per=C*R
for part in range((len(al)+per-1)//per):
    W=Image.new('RGB',(C*S,R*(S+16)),'white'); d=ImageDraw.Draw(W)
    for i,r in enumerate(al[part*per:(part+1)*per]):
        x,y=(i%C)*S,(i//C)*(S+16)
        try: im=Image.open(B+r+'.png').convert('RGB')
        except Exception as e: print(r,e); continue
        im.draft; W.paste(im.resize((S-3,S-3)),(x,y)); d.text((x+2,y+S-2),r.split('/')[1][:24],fill='black',font=f)
    W.save(f'/tmp/n19/un{part}.jpg',quality=82)
