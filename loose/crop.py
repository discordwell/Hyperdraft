import json,sys
from PIL import Image, ImageDraw
d,mark,t0,t1,x,y,w,h=sys.argv[1],int(sys.argv[2]),*map(int,sys.argv[3:9]); cols=int(sys.argv[9]) if len(sys.argv)>9 else 4; every=int(sys.argv[10]) if len(sys.argv)>10 else 16; W=int(sys.argv[11]) if len(sys.argv)>11 else 430
F=json.load(open(f"{d}/film.json")); m=F["marks"][mark]; fr=[]; last=-1e9
for t,f in F["frames"]:
    k=t-m["ms"]
    if t0<=k<=t1 and t-last>=every: fr.append((k,f)); last=t
im0=Image.open(f"{d}/{fr[0][1]}"); sx=im0.width/F.get("width",im0.width)
H=round(W*h/w); rows=-(-len(fr)//cols); S=Image.new("RGB",(cols*(W+4),rows*(H+18)),"white"); D=ImageDraw.Draw(S)
for i,(k,f) in enumerate(fr):
    im=Image.open(f"{d}/{f}").convert("RGB").crop((x,y,x+w,y+h)).resize((W,H)); X,Y=(i%cols)*(W+4),(i//cols)*(H+18); S.paste(im,(X,Y)); D.text((X+2,Y+H+3),f"{k:.0f} ms",fill="black")
S.save("/tmp/crop.jpg",quality=80); print(len(fr),im0.size)
