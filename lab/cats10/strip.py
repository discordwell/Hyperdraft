import json,sys
from PIL import Image,ImageDraw
d,sound,out,w=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]); F=json.load(open(d+'/film.json')); t=[s['ms'] for s in F['sounds'] if s['name']==sound][0]
want=[t+x for x in (-60,40,110,180,260,340,430,560)]; pics=[min(F['frames'],key=lambda f:abs(f[0]-x)) for x in want]
ims=[Image.open(d+'/'+f).convert('RGB') for _,f in pics]; box=eval(sys.argv[5]) if len(sys.argv)>5 else (0,0,1,1)
ims=[i.crop((int(box[0]*i.width),int(box[1]*i.height),int(box[2]*i.width),int(box[3]*i.height))) for i in ims]; h=round(ims[0].height*w/ims[0].width)
S=Image.new('RGB',(4*w+12,2*(h+18)),'white'); D=ImageDraw.Draw(S)
for k,i in enumerate(ims): x,y=(k%4)*(w+4),(k//4)*(h+18); S.paste(i.resize((w,h)),(x,y)); D.text((x+3,y+h+3),f'{pics[k][0]-t} ms',fill='black')
S.save(out,quality=85)
