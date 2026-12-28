# Two paintings of the comic had the ship in them with five plain arms, whatever she had become in a run (2026-12-28). Out of them this cuts what stays painted:
# Jennifer Holdstal before her, and the people of the landing with the ring of dust; she herself is laid in between (`saga/whole.ts`).   python3 cut.py
from pathlib import Path
from PIL import Image, ImageDraw; import numpy as np
from scipy import ndimage as nd
HERE = Path(__file__).parent; ART = HERE.parent / 'art'
a=np.array(Image.open(HERE / 'last-hands.webp').convert('RGBA')); H,W=a.shape[:2]; c=a[...,:3].astype(int); v=c.max(2); s=c.max(2)-c.min(2); yy,xx=np.mgrid[:H,:W]
m=np.zeros((H,W),bool); m[(yy>=826)&(xx>470)&(xx<720)]=True
head=(yy>=764)&(yy<826)&(xx>=584)&(xx<=636); gray=head&(s<22)&(v>85)&(v<215); vest=(yy>=814)&(yy<826)&(xx>574)&(xx<646)&(c[...,2]>c[...,0]+15)&(v>90); skin=head&(yy>=790)&(c[...,0]>190)&(c[...,1]-c[...,2]>18)
lab,n=nd.label(nd.binary_closing(gray|skin|vest,iterations=4)); sizes=nd.sum(gray|skin|vest,lab,range(1,n+1)); core=np.isin(lab,[i+1 for i,q in enumerate(sizes) if q>10]); core=nd.binary_fill_holes(core)
ring=nd.binary_dilation(core,iterations=5)&(v<110); m|=core|ring; m&=a[...,3]>0; l2,n2=nd.label(m,np.ones((3,3))); m=l2==1+np.argmax(nd.sum(m,l2,range(1,n2+1)))
hm=nd.binary_fill_holes(nd.binary_closing(m&(yy<826)&(yy>756),iterations=3))&(yy<822)&(yy>758); hm=nd.binary_opening(hm,iterations=4); hm=nd.binary_dilation(hm,iterations=1); m=(m&(yy>=812))|hm; m&=a[...,3]>0; m[(yy<830)&((xx<562)|(xx>662))]=False; m[(yy>=795)&(yy<=799)&((xx<=586)|(xx>=631))]=False
out=a.copy(); out[~m]=0; Image.fromarray(out).save(ART / 'last-jennifer.webp',quality=92,method=6,alpha_quality=100)

# The people of the landing and the ring of dust, without the ship and its five legs: her own hands of this run stand on it.
b=np.array(Image.open(HERE / 'arrive-her.webp').convert('RGBA')); h,w=b.shape[:2]; c=b[...,:3].astype(int); yy,xx=np.mgrid[:h,:w]; low=yy>=606
blue=low&(yy<706)&(c[...,2]>c[...,0]+14)&(b[...,3]>100); hands=nd.binary_dilation(nd.binary_opening(blue,iterations=1),iterations=11)&(yy<706)&low
dust=np.array([254,232,206]); keep=b.copy(); keep[~low]=0; keep[hands]=0
im=Image.fromarray(keep); d=ImageDraw.Draw(im); INK=(22,17,26,255); al=lambda x,y0,y1:[y for y in range(y0,y1) if im.getpixel((x,y))[3]>200]
kk=np.array(im); kk[hands&(yy>640)&(yy<700)]=[*dust,255]; im=Image.fromarray(kk); d=ImageDraw.Draw(im)
for x0,x1,n in ((302,424,3),(640,778,3),(1036,1236,5)):
    while not al(x0,606,690): x0-=2
    while not al(x1,606,690): x1+=2
    ya,yb=al(x0,606,690)[0],al(x1,606,690)[0]; pts=[]
    for x in range(x0,x1+1):
        t=(x-x0)/(x1-x0); u=(t*n)%1 if x<x1 else 1; pts.append((x,ya+(yb-ya)*t+4-13*(1-(2*u-1)**2)**.5))
    for x,y in pts:
        for q in range(600,641): im.putpixel((x,q),(*dust.tolist(),255) if q>y else (0,0,0,0))
    d.line(pts,fill=INK,width=3,joint='curve')
im.save(ART / 'arrive-crowd.webp',quality=92,method=6,alpha_quality=100)
