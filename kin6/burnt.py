"""The ragged edge of burning paper: bites along a line in a sheet two and a half times as high as what burns."""
import random, urllib.parse
random.seed(11)
xs=[0.0]
while xs[-1]<100: xs.append(xs[-1]+random.choice([3.2,4.4,6.5,9.5,13]))
xs[-1]=100.0
pts=[(x, 134+random.uniform(-9,9)+6*((i%3)-1)) for i,x in enumerate(xs)]
d=f"{pts[0][0]:.1f} {pts[0][1]:.1f}"
for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
    w=x1-x0
    d+=f"Q{(x0+x1)/2+random.uniform(-.15,.15)*w:.1f} {min(y0,y1)-w*random.uniform(.7,1.5):.1f} {x1:.1f} {y1:.1f}"
head="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 250' preserveAspectRatio='none'>"
mask=head+f"<path d='M0 0L{d}L100 0Z'/></svg>"
line=lambda c,w,dy=0,o=1: f"<path d='M{d}' transform='translate(0 {dy})' fill='none' stroke='{c}' stroke-width='{w}' stroke-opacity='{o}' stroke-linejoin='round'/>"
glow=head+line('#1c0f12',13,-7,.55)+line('#2b120c',7,-4,.95)+line('#d8431a',4.6,-.6)+line('#ffb347',2.2,.4)+line('#fff4bf',.9,1)+"</svg>"
enc=lambda s:"data:image/svg+xml,"+urllib.parse.quote(s,safe=" ='/:,()-.MLQZ")
print(enc(mask)); print(enc(glow))
open('/tmp/kin6/mask.txt','w').write(enc(mask)); open('/tmp/kin6/glow.txt','w').write(enc(glow))
