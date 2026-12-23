# sheet.py out.png scale a.png[:x0,y0,x1,y1] ... side by side
import sys
from PIL import Image
ims=[]
for a in sys.argv[3:]:
    f,_,c=a.partition(':'); i=Image.open('~/lab/scp-7/shots/'+f+'.png').convert('RGB')
    if c: i=i.crop(tuple(int(v) for v in c.split(',')))
    ims.append(i)
k=float(sys.argv[2]); o=Image.new('RGB',(sum(i.width+10 for i in ims),max(i.height for i in ims)),(255,0,255)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+10
o.resize((int(o.width*k),int(o.height*k)),Image.LANCZOS).save('~/lab/scp-7/'+sys.argv[1])
