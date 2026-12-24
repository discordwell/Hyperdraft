import sys
from PIL import Image
# tile.py out cols w h crop(x0,y0,x1,y1|-) files...
out,cols,w,h,crop,*fs=sys.argv[1:]; cols,w,h=int(cols),int(w),int(h)
import math
W=Image.new('RGB',(cols*(w+4),math.ceil(len(fs)/cols)*(h+4)))
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGB')
    if crop!='-': im=im.crop(tuple(map(int,crop.split(','))))
    W.paste(im.resize((w,h),Image.LANCZOS),((i%cols)*(w+4),(i//cols)*(h+4)))
W.save(out,quality=88)
