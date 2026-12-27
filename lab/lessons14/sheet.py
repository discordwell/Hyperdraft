"""sheet.py <game-size> : the pictures of one walk on sheets, six (desk) or eight (phone) at a time."""
import sys,glob; from PIL import Image
d=f'~/lab/lessons14/walk/{sys.argv[1]}'; f=sorted(glob.glob(d+'/[0-9]*.jpg')); ph='phone' in sys.argv[1]
c,r,w=(6,2,300) if ph else (2,3,860)
for s in range(0,len(f),c*r):
    g=[Image.open(x) for x in f[s:s+c*r]]; h=int(g[0].height*w/g[0].width); S=Image.new('RGB',(c*w,-(-len(g)//c)*h))
    for i,x in enumerate(g): S.paste(x.resize((w,h)),((i%c)*w,(i//c)*h))
    S.save(f'{d}/sheet-{s//(c*r)}.jpg',quality=80); print(f'{d}/sheet-{s//(c*r)}.jpg')
