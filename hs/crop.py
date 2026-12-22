import sys; from PIL import Image
out,box,cols,scale=sys.argv[1],tuple(map(int,sys.argv[2].split(','))),int(sys.argv[3]),float(sys.argv[4]); ims=[Image.open(f).convert('RGB').crop(box) for f in sys.argv[5:]]
w,h=int(ims[0].width*scale),int(ims[0].height*scale); rows=-(-len(ims)//cols); s=Image.new('RGB',(cols*(w+6),rows*(h+6)))
for i,m in enumerate(ims): s.paste(m.resize((w,h),Image.LANCZOS),((i%cols)*(w+6),(i//cols)*(h+6)))
s.save(out)
