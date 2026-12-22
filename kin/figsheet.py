import sys
from PIL import Image
D='~/wt/kin/frontend/src/table/games/kindling/figures/'
out,cols,W,H,*ids=sys.argv[1:]; cols,W,H=int(cols),int(W),int(H)
s=Image.new('RGB',(W*cols,H*((len(ids)+cols-1)//cols)),(196,186,150))
for i,n in enumerate(ids):
    m=Image.open(D+n+'.webp').convert('RGBA'); k=min((W-10)/m.width,(H-10)/m.height); m=m.resize((int(m.width*k),int(m.height*k)),Image.LANCZOS)
    s.paste(m,((i%cols)*W+(W-m.width)//2,(i//cols)*H+(H-m.height)//2),m)
s.save(out,quality=88)
