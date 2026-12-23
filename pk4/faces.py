import json
from PIL import Image,ImageDraw
s=open('/tmp/pk4/wiki.json').read(); s=s[s.index('{'):]
d,_=json.JSONDecoder().raw_decode(s)
mons=[c for c in d['cards'] if c['group']=='Pokémon']
W,H=290,405
for p in range(2):
    m=mons[p*21:p*21+21]
    im=Image.new('RGB',(W*7,(H+16)*3),'white'); dr=ImageDraw.Draw(im)
    for i,c in enumerate(m):
        f=Image.open('/tmp/pk4/out/faces/'+c['art'].split('/')[1]+'.img').convert('RGB'); 
        if i==0: print(f.size)
        x,y=(i%7)*W,(i//7)*(H+16)
        im.paste(f.resize((W-6,H)),(x,y+16)); dr.text((x+4,y+2),c['key']['name']+' '+c['art'][8:],fill='red')
        for k in range(1,20):
            yy=y+16+H*k/20
            dr.line((x,yy,x+(W-6 if k%2==0 else 14),yy),fill=('red' if k%2==0 else 'blue'),width=1)
            if k%2==0: dr.text((x+W-22,yy-11),str(k*5),fill='red',stroke_width=1,stroke_fill='white')
    im.save(f'/tmp/pk4/out/faces-{p}.png')
