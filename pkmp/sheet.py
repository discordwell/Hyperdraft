import sys,glob,os
from PIL import Image
pat,cols,w,a,b,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
f=sorted(glob.glob(pat),key=os.path.getmtime)[a:b]; im=[Image.open(x).convert('RGB') for x in f]; h=round(w*im[0].height/im[0].width)
s=Image.new('RGB',(cols*w,h*((len(im)+cols-1)//cols)))
for i,x in enumerate(im): s.paste(x.resize((w,h)),((i%cols)*w,(i//cols)*h))
s.save(out,quality=84); print(len(f),[os.path.basename(x)[21:-4] for x in f])
