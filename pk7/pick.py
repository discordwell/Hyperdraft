# pick.py <name> <out> <width> <cols> t1 t2 ... : the pictures nearest to these times
import json,sys
from PIL import Image, ImageDraw
n,out,w,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); ts=[float(x) for x in sys.argv[5:]]
L=json.load(open(f'/tmp/pk7/out/{n}/list.json'))['list']; P=[min(L,key=lambda l:abs(l[0]-t)) for t in ts]
im=Image.open(P[0][1]); h=round(im.height*w/im.width); S=Image.new('RGB',(cols*(w+4),-(-len(P)//cols)*(h+16)),'white'); D=ImageDraw.Draw(S)
for k,(t,p,say) in enumerate(P): X,Y=(k%cols)*(w+4),(k//cols)*(h+16); S.paste(Image.open(p).resize((w,h)),(X,Y+14)); D.text((X+2,Y+1),f'{t} {say}'[:w//6],fill='#900')
S.save(f'/tmp/pk7/out/{out}.jpg',quality=86); print(S.size)
