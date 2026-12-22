import sys; sys.path.insert(0,'~/wt/depths')
from PIL import Image, ImageDraw
from src.cards.depths.fleets import CARDS
A='~/pictures/assets/'
boats=[c for c in CARDS.values() if c.kind in('boat','mine')]
print(len(boats),len(CARDS))
S=420
for k in range(0,len(boats),12):
    b=boats[k:k+12]; o=Image.new('RGB',(S*4,S*3))
    for i,c in enumerate(b):
        im=Image.open(A+c.art.replace('card/','card_art/',1)).convert('RGB'); 
        if k==0 and i==0: print(im.size)
        im=im.resize((S,S)); o.paste(im,((i%4)*S,(i//4)*S)); ImageDraw.Draw(o).text(((i%4)*S+6,(i//4)*S+4),f"{c.name} | {c.art.split('/')[-1]}",fill='yellow')
    o.save(f'/tmp/dp/boats{k//12}.jpg',quality=80)
