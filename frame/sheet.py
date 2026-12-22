import sys
from PIL import Image, ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(f'/tmp/frame/shots/{n}.png').convert('RGB') for n in sys.argv[4:]]
ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]; h=max(i.height for i in ims); rows=-(-len(ims)//cols)
s=Image.new('RGB',(cols*(w+6),rows*(h+22)),'white'); d=ImageDraw.Draw(s)
for k,(i,n) in enumerate(zip(ims,sys.argv[4:])): x,y=(k%cols)*(w+6),(k//cols)*(h+22); d.text((x+4,y+4),n,'black'); s.paste(i,(x,y+20))
s.save(out)
