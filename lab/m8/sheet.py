# sheet.py out.jpg width cols a.png b.png ...
import sys; from PIL import Image
out,w,c,*fs=sys.argv[1:]; w=int(w); c=int(c); ims=[]
for f in fs:
    i=Image.open(f).convert('RGB'); ims.append(i.resize((w,round(i.height*w/i.width)),Image.LANCZOS))
h=max(i.height for i in ims); rows=(len(ims)+c-1)//c; s=Image.new('RGB',(c*(w+8),rows*(h+8)),'white')
for n,i in enumerate(ims): s.paste(i,((n%c)*(w+8),(n//c)*(h+8)))
s.save(out,quality=88)
