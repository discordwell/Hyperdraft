import json,sys
from PIL import Image,ImageDraw
d,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); step=int(sys.argv[4]) if len(sys.argv)>4 else 1
F=[f for f in json.load(open(d+'/film.json'))['frames'] if a<=f[0]<=b][::step][:30]
ims=[(t,Image.open(d+'/'+p)) for t,p in F]; print(len(F)); w,h=ims[0][1].size; s=380/w if w>600 else 1; W,H=int(w*s),int(h*s); n=5 if w>600 else 8
O=Image.new('RGB',(W*n,(H+18)*((len(ims)+n-1)//n)),'white'); D=ImageDraw.Draw(O)
for i,(t,m) in enumerate(ims): x,y=i%n*W,i//n*(H+18); O.paste(m.resize((W,H)),(x,y)); D.text((x+3,y+H+2),str(t),'black')
O.save('/tmp/near.jpg')
