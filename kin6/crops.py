import sys
from PIL import Image
# crops.py out.jpg WxH-cols file:l,t,r,b ...
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[]
for a in sys.argv[4:]:
    f,_,c=a.partition(':'); im=Image.open(f).convert('RGB')
    if c: l,t,r,b=map(float,c.split(',')); im=im.crop((int(l*im.width),int(t*im.height),int(r*im.width),int(b*im.height)))
    ims.append(im.resize((w,round(im.height*w/im.width))))
h=max(i.height for i in ims); rows=-(-len(ims)//cols); S=Image.new('RGB',(cols*(w+4),rows*(h+4)),'white')
for i,im in enumerate(ims): S.paste(im,((i%cols)*(w+4),(i//cols)*(h+4)))
S.save(out,quality=85)
