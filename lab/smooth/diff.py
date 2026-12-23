import sys
from PIL import Image, ImageChops, ImageStat
a,b=[Image.open(p).convert('RGB') for p in sys.argv[1:3]]; d=ImageChops.difference(a,b).convert('L'); m=d.point(lambda v:255 if v>6 else 0)
print(sys.argv[1].split('/')[-1],'mean',round(ImageStat.Stat(d).mean[0],3),'max',d.getextrema()[1],'pixels over 6:',sum(1 for v in m.getdata() if v),'box',m.getbbox())
d.point(lambda v:min(255,v*8)).save(sys.argv[3])
