import sys
from PIL import Image, ImageDraw, ImageFont
rows=[l.rstrip('\n').split(' | ') for l in open('/tmp/nine-cards.txt').read().split('\n')[1:] if l.strip()]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
S=200; C=9
part=int(sys.argv[1]); per=C*5
sel=rows[part*per:(part+1)*per]
W=Image.new('RGB',(C*S,5*(S+34)),'white'); d=ImageDraw.Draw(W)
for i,r in enumerate(sel):
    x,y=(i%C)*S,(i//C)*(S+34)
    W.paste(Image.open(f'~/pictures/assets/card_art/beyond/{r[6]}.png').convert('RGB').resize((S-4,S-4)),(x,y))
    d.text((x+2,y+S-2),r[1][:25],fill='black',font=f); d.text((x+2,y+S+14),r[6].split('/')[1][:26],fill='gray',font=f)
W.save(f'/tmp/n19/raw{part}.jpg',quality=85)
