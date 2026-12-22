# sheet.py out w cols names...
import sys; from PIL import Image
out,w,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(f'/tmp/d/shots/{n}.png').convert('RGB') for n in sys.argv[4:]]
ims=[m.resize((w,m.height*w//m.width)) for m in ims]; h=max(m.height for m in ims); rows=-(-len(ims)//cols)
o=Image.new('RGB',((w+10)*cols,(h+10)*rows),'white')
for i,m in enumerate(ims): o.paste(m,(i%cols*(w+10),i//cols*(h+10)))
o.save(f'/tmp/d/shots/{out}.png')
