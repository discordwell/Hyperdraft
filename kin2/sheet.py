"""sheet.py out cols scale names...  pictures in rows"""
import sys
from PIL import Image
out,cols,scale,*ns=sys.argv[1:]; cols=int(cols); scale=float(scale)
ims=[Image.open(f'shots/{n}.png').convert('RGB') for n in ns]; w,h=int(ims[0].width*scale),int(ims[0].height*scale)
s=Image.new('RGB',(cols*(w+4),((len(ims)+cols-1)//cols)*(h+4)),'white')
for i,im in enumerate(ims): s.paste(im.resize((w,h)),((i%cols)*(w+4),(i//cols)*(h+4)))
s.save(out)
