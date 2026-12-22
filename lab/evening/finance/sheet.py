import sys
from PIL import Image
out,cols,*fs=sys.argv[1:]; cols=int(cols)
im=[Image.open(f'shots/{f}.png').convert('RGB') for f in fs]
w,h=im[0].size; s=min(1,2000/(cols*w)); w2,h2=int(w*s),int(h*s); rows=-(-len(im)//cols)
o=Image.new('RGB',(w2*cols,h2*rows))
for i,x in enumerate(im): o.paste(x.resize((w2,h2)),((i%cols)*w2,(i//cols)*h2))
o.save(f'shots/{out}.png')
