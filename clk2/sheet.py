import sys; from PIL import Image, ImageDraw; from pathlib import Path
d,out,cols,every=Path(sys.argv[1]),sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); a,b=(int(x) for x in sys.argv[5].split('-'))
fs=[f for f in sorted(d.glob('*.jpg')) if a<=int(f.stem)<=b]; last=-9999; keep=[]
for f in fs:
    if int(f.stem)-last>=every: keep.append(f); last=int(f.stem)
ims=[Image.open(f) for f in keep]; w,h=ims[0].size; rows=(len(ims)+cols-1)//cols
o=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims):
    ImageDraw.Draw(im).text((w//2,4),keep[i].stem,fill='red'); o.paste(im,(w*(i%cols),h*(i//cols)))
o.save(out); print(len(ims), o.size)
