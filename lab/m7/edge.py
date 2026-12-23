# edge.py <scene-size> from to y x0 : where the dark edge of the held card is, per picture
import sys
from PIL import Image
n,a,b,y,x0=sys.argv[1],*map(int,sys.argv[2:6]); out=[]
for f in range(a,b):
    im=Image.open(f'~/lab/m7/out/shots/{n}/{f:03d}.jpg').convert('L'); r=[im.getpixel((x,y)) for x in range(x0,im.width)]
    out.append(next((x0+i for i in range(len(r)-6) if max(r[i:i+6])<42),None))
print(out)
