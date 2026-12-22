import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
from scipy import ndimage as nd
A=os.path.expanduser('~/pictures/frontend/public/scp-art/'); OUT=sys.argv[1]; RIM=(243,239,226)
P={
 'noname':('acw/acw-hero-agent-no-name','36,14.4 31,18 30.6,22 29.8,24.6 32,30 32.5,33 27,36 22.5,40 20.5,45 20.4,54 21.5,61 27,66.5 31,70 32,75.5 59.5,75.5 58,66 56.5,58 54,47 49.5,37 45,33 45,30 46,26 48,23.5 46.5,18 42,14.4'),
 'helix':('kbo/kbo-hero-rook-team-helix','18,25.6 13.5,28 12.4,32 8,34.5 3.2,40 1.8,46 1.8,56 5,64 12,67.5 16,69 19.5,75 21.5,84 21,97 29.6,97 28.8,84 29.6,73 30.5,67.4 34,65.4 33.8,50 33.2,36.5 30.5,32.6 24.4,32 24.4,28.5 22,26'),
 'sato':('kbo/kbo-hero-chief-sato-lastdoor','40,23.3 38.2,27.5 38,31 35,34.6 32,43 27.5,53 24.8,57.5 19.7,62 19.5,72.5 22.2,81.5 24.8,90 25.3,100 48,100 46.3,90.5 44.5,80 47.7,75.5 46.6,68 45,66.3 50,60.6 59,62.3 68,59.4 71,54 73,49.4 71.8,45.6 66.5,46.6 59,48.3 51.6,47 50.4,42.6 53.4,41.6 55.2,36.5 56.6,31.7 53,27 47.6,24.8 43,23.2'),
}
for k,(f,p) in P.items():
    im=Image.open(A+f+'.png').convert('RGB'); pts=np.array([list(map(float,q.split(','))) for q in p.split()])
    x0,y0=pts.min(0); x1,y1=pts.max(0); s=780/(y1-y0); big=im.resize((round(100*s),round(100*s)),Image.LANCZOS)
    pad=24; box=(int(x0*s)-pad,int(y0*s)-pad,int(x1*s)+pad,int(y1*s))
    big=big.crop(box); m=Image.new('L',big.size); q=[]; n=len(pts); PT=[((x*s-box[0]),(y*s-box[1])) for x,y in pts]
    for i in range(n):
        a,b,c=PT[i-1],PT[i],PT[(i+1)%n]; m0=((a[0]+b[0])/2,(a[1]+b[1])/2); m1=((b[0]+c[0])/2,(b[1]+c[1])/2)
        flat=b[1]>big.size[1]-6 or abs(b[1]-big.size[1])<6
        if flat: q+= [b]; continue
        for t in np.linspace(0,1,8): q.append(((1-t)**2*m0[0]+2*t*(1-t)*b[0]+t*t*m1[0],(1-t)**2*m0[1]+2*t*(1-t)*b[1]+t*t*m1[1]))
    ImageDraw.Draw(m).polygon(q,fill=255); M=np.asarray(m)>127
    soft=np.clip(nd.gaussian_filter(M.astype(float),1.1),0,1); d=nd.distance_transform_edt(~M); rim=np.clip((9.5-nd.gaussian_filter(d,2))/1.4,0,1)
    rgb=np.asarray(ImageEnhance.Contrast(ImageEnhance.Brightness(big).enhance(1.8)).enhance(.97)).astype(float)
    out=np.zeros(rgb.shape[:2]+(4,)); out[...,:3]=rgb*soft[...,None]+np.array(RIM)*(1-soft[...,None]); out[...,3]=np.maximum(soft,rim)*255
    o=Image.fromarray(out.astype('uint8'),'RGBA'); bb=o.getchannel('A').point(lambda x:255 if x>8 else 0).getbbox(); o=o.crop(bb); o=o.resize((round(o.size[0]*560/o.size[1]),560),Image.LANCZOS); o.save(f'{OUT}/{k}.webp',quality=82); print(k,o.size)
