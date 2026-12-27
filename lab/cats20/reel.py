import sys, json
from PIL import Image, ImageChops, ImageDraw
# reel.py <dir> <out> [from] [to] [every] [cols] [w] [crop x0,y0,x1,y1]
a=sys.argv[1:]; d,o=a[:2]; fr=int(a[2]) if len(a)>2 else 0; to=int(a[3]) if len(a)>3 else 10**9; ev=int(a[4]) if len(a)>4 else 100; cols=int(a[5]) if len(a)>5 else 8; w=int(a[6]) if len(a)>6 else 220
box=tuple(map(int,a[7].split(','))) if len(a)>7 else None
J=json.load(open(d+'/film.json')); m=[k for k in J['marks'] if k['say'].startswith('press')][0]['ms']; keep=[]; last=None; lt=-10**9
for t,f in J['frames']:
    t-=m
    if t<fr or t>to or t-lt<ev: continue
    im=Image.open(f'{d}/{f}').convert('RGB'); im=im.crop(box) if box else im; s=im.resize((im.width//3,im.height//3)).convert('L')
    if last is not None and s.size==last.size and sum(ImageChops.difference(s,last).point(lambda p:255 if p>22 else 0).histogram()[255:])<6: continue
    last=s; lt=t; keep.append((t,im))
keep=keep[:cols*7]; h=round(keep[0][1].height*w/keep[0][1].width); S=Image.new('RGB',(cols*w,-(-len(keep)//cols)*(h+15)),'white'); D=ImageDraw.Draw(S)
for i,(t,im) in enumerate(keep):
    x,y=i%cols*w,i//cols*(h+15); S.paste(im.resize((w,h)),(x,y)); nx=keep[i+1][0] if i+1<len(keep) else t+1500
    D.text((x+3,y+h+1),f"{t}  "+' '.join(s['name'].split('.')[0] for s in J['sounds'] if t<=s['ms']-m<nx)[:40],fill='black')
S.save(o,quality=80); print(o,S.size,len(keep),'of',len(J['frames']))
