import sys,glob
from PIL import Image,ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=[f for a in sys.argv[4:] for f in sorted(glob.glob(a))]
ims=[Image.open(f).convert('RGB') for f in fs]; ims=[i.resize((w,round(i.height*w/i.width))) for i in ims]
h=max(i.height for i in ims);R=-(-len(ims)//cols);S=Image.new('RGB',(cols*(w+4),R*(h+16)),'white');D=ImageDraw.Draw(S)
for k,i in enumerate(ims):
    x,y=(k%cols)*(w+4),(k//cols)*(h+16);S.paste(i,(x,y+14));D.text((x+2,y+1),fs[k].split('/')[-1],fill='#a00')
S.save(out,quality=82);print(S.size)
