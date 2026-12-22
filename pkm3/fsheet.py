import sys,glob
from PIL import Image
out,pat,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]); w=int(sys.argv[4])
ims=[Image.open(n).convert('RGB') for n in sorted(glob.glob('/tmp/pkm3/shots/'+pat))]
h=int(w*ims[0].height/ims[0].width); rows=-(-len(ims)//cols)
s=Image.new('RGB',(cols*(w+6),rows*(h+6)),'white')
for i,im in enumerate(ims): s.paste(im.resize((w,h)),((i%cols)*(w+6),(i//cols)*(h+6)))
s.save(out)
