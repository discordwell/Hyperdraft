import json, sys
from PIL import Image, ImageDraw, ImageFont
d=sys.argv[1]; J=json.load(open(d+'/list.json')); w=J['w']; cols=J['cols']; font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",12)
L=J['list']; im=Image.open(L[0][1]); h=round(im.height*w/im.width); rows=-(-len(L)//cols)
S=Image.new('RGB',(cols*(w+4),rows*(h+20)),'white'); D=ImageDraw.Draw(S)
for i,(t,p,say) in enumerate(L):
    x,y=(i%cols)*(w+4),(i//cols)*(h+20); S.paste(Image.open(p).resize((w,h)),(x,y+18))
    s=' '.join(n for ms,n,g in J['heard'] if (L[i-1][0] if i else -1e9)<ms<=t)
    D.text((x+2,y+2),f"{t} {say[:34]} | {s}"[:int(w/6.5)],fill='#900',font=font)
S.save(d+'.jpg',quality=84)
