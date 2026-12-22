import sys
from PIL import Image
out,*L=sys.argv[1:]
s=Image.new('RGB',(400*len(L),844))
for i,n in enumerate(L): s.paste(Image.open(f'shots/{n}.png'),(i*400,0))
s.save(f'shots/{out}.png')
