import sys,glob,re,os
from PIL import Image
d=sys.argv[1]; games=sys.argv[2].split(','); out=sys.argv[3]; w=int(sys.argv[4]); cols=int(sys.argv[5])
ims=[]
for g in games:
    fs=sorted(glob.glob(f'{d}/play-{g}-*.png'))
    if not fs: print('none',g); continue
    f=fs[int(len(fs)*.6)]; print(os.path.basename(f)); im=Image.open(f).convert('RGB'); im.thumbnail((w,10000)); ims.append(im)
h=max(i.height for i in ims); rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(cols*(w+6),rows*(h+6)))
for k,i in enumerate(ims): s.paste(i,((k%cols)*(w+6),(k//cols)*(h+6)))
s.save(out)
