import json,sys
from PIL import Image,ImageDraw
d,n,out,box,step=sys.argv[1],int(sys.argv[2]),sys.argv[3],eval(sys.argv[4]),int(sys.argv[5]); F=json.load(open(d+'/film.json')); t=[s['ms'] for s in F['sounds'] if s['name']=='growl'][n]
fr=[f for f in F['frames'] if t-120<=f[0]<=t+640][::step]; w=300
ims=[Image.open(d+'/'+f).convert('RGB') for _,f in fr]; ims=[i.crop((int(box[0]*i.width),int(box[1]*i.height),int(box[2]*i.width),int(box[3]*i.height))) for i in ims]; h=round(ims[0].height*w/ims[0].width)
c=6; r=-(-len(ims)//c); S=Image.new('RGB',(c*(w+4),r*(h+16)),'white'); D=ImageDraw.Draw(S)
for k,i in enumerate(ims): x,y=(k%c)*(w+4),(k//c)*(h+16); S.paste(i.resize((w,h),3),(x,y)); D.text((x+3,y+h+2),f'{fr[k][0]-t} ms',fill='black')
S.save(out,quality=88)
