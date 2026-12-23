# cut.py <name> <first> <last> <x,y,w,h> <width> <cols> [every]: larger pictures of a part
import sys, json
from PIL import Image, ImageDraw
n,a,b,box,w,cols=sys.argv[1:7]; ev=int(sys.argv[7]) if len(sys.argv)>7 else 1
L=json.load(open(f'/tmp/pk7/out/{n}/list.json'))['list']; x,y,ww,h=map(int,box.split(',')); w=int(w); cols=int(cols)
P=[i for i in range(int(a),min(int(b)+1,len(L)),ev)]; hh=round(h*w/ww); S=Image.new('RGB',(cols*(w+4),-(-len(P)//cols)*(hh+16)),'white'); D=ImageDraw.Draw(S)
for k,i in enumerate(P):
    im=Image.open(L[i][1]).crop((x,y,x+ww,y+h)).resize((w,hh)); X,Y=(k%cols)*(w+4),(k//cols)*(hh+16); S.paste(im,(X,Y+14)); D.text((X+2,Y+1),str(L[i][0]),fill='#900')
S.save(f'/tmp/pk7/out/{n}-cut.jpg',quality=86); print(S.size)
