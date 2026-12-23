"""sheet.py <dir> <every ms> [--from ms] [--to ms] [--crop l,t,r,b in shares] [--cols n] [--w px]"""
import sys, os
from PIL import Image, ImageDraw
a=sys.argv; d=a[1]; every=int(a[2])
def o(k,v): return a[a.index(k)+1] if k in a else v
lo,hi=int(o('--from',0)),int(o('--to',10**7)); cols=int(o('--cols',5)); w=int(o('--w',380))
crop=[float(x) for x in o('--crop','0,0,1,1').split(',')]
fs=sorted((int(f[:-4]),f) for f in os.listdir(d) if f.endswith('.jpg') and f[:-4].isdigit())
pick=[]; t=lo
while t<=min(hi,fs[-1][0]):
    c=[x for x in fs if x[0]<=t] or fs[:1]
    if not pick or pick[-1][0]!=c[-1][0]: pick.append(c[-1])
    t+=every
ims=[]
for ms,f in pick[:40]:
    im=Image.open(f'{d}/{f}').convert('RGB'); W,H=im.size; im=im.crop((int(crop[0]*W),int(crop[1]*H),int(crop[2]*W),int(crop[3]*H))); im=im.resize((w,round(im.height*w/im.width))); ims.append((ms,im))
h=ims[0][1].height; rows=-(-len(ims)//cols); S=Image.new('RGB',(cols*(w+4),rows*(h+16)),'white'); D=ImageDraw.Draw(S)
for i,(ms,im) in enumerate(ims):
    x,y=(i%cols)*(w+4),(i//cols)*(h+16); S.paste(im,(x,y)); D.text((x+3,y+h+2),f'{ms} ms',fill='black')
S.save(d.rstrip('/')+'.sheet.jpg',quality=82); print(d,len(fs),'pictures',len(ims),'shown')
