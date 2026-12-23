import json,sys
from PIL import Image,ImageDraw
f,w,c,skip=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]) if len(sys.argv)>4 else 0; d=f'/tmp/hand/pages/{f}'; S=json.load(open(d+'/said.json'))['said']
runs=[];last=None
for i,s in enumerate(S):
    t,what=s.split(' ',1)
    if what!=last: runs.append([what,[]]); last=what
    runs[-1][1].append((int(t),i))
pick=[]; prev=None
for what,L in runs:
    if what.startswith('left'):
        t0=L[0][0]; row=[(f'last {what[5:]}',prev[1])] if prev else []
        nx=-1
        for t,i in L:
            if t-t0>=nx and len(row)<c: row.append((f'LEFT +{t-t0} {what[5:]}',i)); nx=t-t0+45
        row+=[row[-1]]*(c-len(row)); pick+=row
    prev=L[-1]
pick=pick[skip*c:(skip+5)*c]
ims=[(t,Image.open(f'{d}/{i:03d}.jpg')) for t,i in pick]; h=round(ims[0][1].height*w/ims[0][1].width)
O=Image.new('RGB',(c*(w+3),-(-len(ims)//c)*(h+14)),'white'); D=ImageDraw.Draw(O)
for k,(t,im) in enumerate(ims): O.paste(im.resize((w,h)),((k%c)*(w+3),(k//c)*(h+14))); D.text(((k%c)*(w+3)+2,(k//c)*(h+14)+h+1),t,fill='black')
O.save(f'{d}/leaves.jpg',quality=84); print(f,O.size)
