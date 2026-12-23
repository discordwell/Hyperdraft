import sys
from PIL import Image, ImageDraw
out,*fs=sys.argv[1:]; ims=[Image.open(f).convert('RGB') for f in fs]; W=640; ims=[i.resize((W,round(i.height*W/i.width))) for i in ims]; h=max(i.height for i in ims)+16
s=Image.new('RGB',(3*W+20,-(-len(ims)//3)*h),'white'); d=ImageDraw.Draw(s)
for n,(i,f) in enumerate(zip(ims,fs)): s.paste(i,(n%3*(W+10),n//3*h)); d.text((n%3*(W+10)+4,n//3*h+i.height+2),f,fill='red')
s.save(out)
