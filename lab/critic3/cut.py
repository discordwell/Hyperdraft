import sys, json
from PIL import ImageChops, Image, ImageDraw, ImageFont
d,m,a,b,out,w,cols,crop,every=sys.argv[1:10]; a,b,w,cols,every=map(int,(a,b,w,cols,every)); crop=[float(x) for x in crop.split(',')]
F=json.load(open(d+'/film.json')); m=int(m) if m.isdigit() else [k for k,x in enumerate(F['marks']) if x['say']==m][0]; t0=F['marks'][m]['ms']; font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
pick=[]; last=-1e9
for t,f in F['frames']:
    r=t-t0
    if a<=r<=b and r-last>=every: pick.append((r,f)); last=r
pick=pick[:90]; ims=[]
for r,f in pick:
    i=Image.open(d+'/'+f).convert('RGB'); W,H=i.size; i=i.crop((int(crop[0]*W),int(crop[1]*H),int(crop[2]*W),int(crop[3]*H))); i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    if ims and max(ImageChops.difference(ims[-1][1].resize((w//4,i.height//4)).convert('L'),i.resize((w//4,i.height//4)).convert('L')).getextrema())<26: continue
    ims.append((r,i))
h=ims[0][1].height; ims=ims[:32]; rows=-(-len(ims)//cols); S=Image.new('RGB',(cols*(w+6),rows*(h+22)),'white'); D=ImageDraw.Draw(S)
snd=[(s['ms']-t0,s['name']) for s in F['sounds']]
for k,(r,i) in enumerate(ims):
    x,y=(k%cols)*(w+6),(k//cols)*(h+22); S.paste(i,(x,y)); n=ims[k+1][0] if k+1<len(ims) else r+every
    D.text((x+2,y+h+2),f"{r:.0f} ms",fill='black',font=font); D.text((x+80,y+h+2),' '.join(s for q,s in snd if r<=q<n),fill='#b00020',font=font)
S.save(out,quality=82)
