import sys,glob
from PIL import Image,ImageDraw
g,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 2
f=sorted(sum((glob.glob(x) for x in g.split(',')),[]))
w=1720//cols; ims=[Image.open(x).convert('RGB') for x in f]; h=max(int(w*i.height/i.width) for i in ims); rows=-(-len(f)//cols)
o=Image.new('RGB',(w*cols,(h+4)*rows),'white'); d=ImageDraw.Draw(o)
for n,(x,i) in enumerate(zip(f,ims)):
    p=((n%cols)*w,(n//cols)*(h+4)); o.paste(i.resize((w-4,int((w-4)*i.height/i.width))),p); d.text((p[0]+6,p[1]+h-14),x.split('/')[-1],fill='red')
o.save(out,quality=85); print(o.size,ims[0].size)
