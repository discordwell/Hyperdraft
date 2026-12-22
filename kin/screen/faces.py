import json,os
from PIL import Image,ImageDraw
c=json.load(open('cards.json')); H=os.path.expanduser('~/pictures/assets/card_art/')
ids=[k for k,v in c.items() if v['kind']=='kin' and v['size']>1]; print(len(ids))
for part in range(3):
    I=ids[part*15:(part+1)*15]; cell=340; S=Image.new('RGB',(5*cell,3*(cell+14)),'white'); d=ImageDraw.Draw(S)
    for i,n in enumerate(I):
        x,y=i%5*cell,i//5*(cell+14); S.paste(Image.open(H+c[n]['art'][5:]).convert('RGB').resize((cell-2,cell-2)),(x,y))
        for t in range(1,10): 
            q=t*(cell-2)//10; col=(255,255,0) if t==5 else (255,255,255)
            d.line((x+q,y,x+q,y+cell-2),fill=col); d.line((x,y+q,x+cell-2,y+q),fill=col)
        d.text((x+3,y+cell-2),n,fill='black')
    S.save(f'faces{part}.jpg',quality=80)
