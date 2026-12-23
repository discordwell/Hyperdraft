import json,sys,os
from PIL import Image,ImageDraw,ImageFont
d=sys.argv[1]; cols=int(sys.argv[2]) if len(sys.argv)>2 else 6; w=int(sys.argv[3]) if len(sys.argv)>3 else 330; crop=[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else None
S=json.load(open(f'{d}/said.json')); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
fs=sorted(x for x in os.listdir(d) if x.endswith('.jpg') and x[0].isdigit()); per=cols*6
for p in range(0,len(fs),per):
    ims=[]
    for x in fs[p:p+per]:
        im=Image.open(f'{d}/{x}')
        if crop: im=im.crop((int(im.width*crop[0]),int(im.height*crop[1]),int(im.width*crop[2]),int(im.height*crop[3])))
        ims.append((x,im.resize((w,round(im.height*w/im.width)))))
    h=ims[0][1].height; R=-(-len(ims)//cols); O=Image.new('RGB',(cols*(w+4),R*(h+18)),'white'); D=ImageDraw.Draw(O)
    for i,(x,im) in enumerate(ims):
        X,Y=(i%cols)*(w+4),(i//cols)*(h+18); O.paste(im,(X,Y)); n=int(x[:3]); D.text((X+2,Y+h+1),f"{n*S['DT']} {S['said'][n][:44]}",fill='black',font=f)
    O.save(f'{d}/sheet{p//per}.jpg',quality=80); print(f'{d}/sheet{p//per}.jpg',O.size)
