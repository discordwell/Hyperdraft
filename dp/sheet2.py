import sys,os; sys.path.insert(0,'~/wt/depths')
from PIL import Image, ImageDraw
from src.cards.depths.fleets import CARDS
A='~/pictures/assets/card_art/depths/submarine_fleet/'
used={c.art.split('/')[-1]:c for c in CARDS.values()}
fs=[f for f in sorted(os.listdir(A)) if f.endswith('.png') and not (f in used and used[f].kind=='boat')]
print(len(fs))
S=300
for k in range(0,len(fs),30):
    b=fs[k:k+30]; o=Image.new('RGB',(S*6,S*5))
    for i,f in enumerate(b):
        im=Image.open(A+f).convert('RGB').resize((S,S)); o.paste(im,((i%6)*S,(i//6)*S)); ImageDraw.Draw(o).text(((i%6)*S+4,(i//6)*S+3),f[:-4]+(' *'+used[f].name if f in used else ''),fill='yellow')
    o.save(f'/tmp/dp/all{k//30}.jpg',quality=78)
