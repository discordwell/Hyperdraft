import sys
from PIL import Image
out,cols,*names=sys.argv[1:]; cols=int(cols); D='~/lab/hs-ninth/'
ims=[Image.open(D+n+'.png').convert('RGB') for n in names]; w=max(i.width for i in ims); h=max(i.height for i in ims); rows=-(-len(ims)//cols)
s=Image.new('RGB',(w*cols+20*(cols-1),h*rows+20*(rows-1)),'white')
for i,im in enumerate(ims): s.paste(im,((i%cols)*(w+20),(i//cols)*(h+20)))
s.save(D+out,quality=88); print(s.size)
