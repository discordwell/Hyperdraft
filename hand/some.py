import json,sys
from PIL import Image,ImageDraw
f,lo,hi,mx,w,c=sys.argv[1],*map(int,sys.argv[2:7]); d=f'/tmp/hand/pages/{f}'; S=json.load(open(d+'/said.json'))['said']
ks=[i for i in range(len(S)) if lo<=int(S[i].split()[0])<=hi]
if len(ks)>mx: ks=[ks[round(i*(len(ks)-1)/(mx-1))] for i in range(mx)]
ims=[]
for i in ks:
    im=Image.open(f'{d}/{i:03d}.jpg'); ims.append((S[i],im.resize((w,round(im.height*w/im.width)))))
h=ims[0][1].height; O=Image.new('RGB',(c*(w+3),-(-len(ims)//c)*(h+14)),'white'); D=ImageDraw.Draw(O)
for k,(t,im) in enumerate(ims): O.paste(im,((k%c)*(w+3),(k//c)*(h+14))); D.text(((k%c)*(w+3)+2,(k//c)*(h+14)+h+1),t,fill='black')
O.save(f'{d}/some.jpg',quality=82); print(O.size,[s for s in S][:0],len(S))
