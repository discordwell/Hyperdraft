"""v.py <out> <height> <png>…: pictures side by side"""
import sys; from PIL import Image
out,h=sys.argv[1],int(sys.argv[2]); ims=[Image.open(p).convert('RGB') for p in sys.argv[3:]]; ims=[i.resize((i.width*h//i.height,h),Image.LANCZOS) for i in ims]
o=Image.new('RGB',(sum(i.width+6 for i in ims),h)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+6
o.save(out,quality=90)
