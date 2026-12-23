import json,sys
from PIL import Image,ImageDraw
f,w,c,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]) if len(sys.argv)>4 else 9; d=f'/tmp/hand/pages/{f}'; S=json.load(open(d+'/said.json'))['said']
runs=[];last=None
for i,s in enumerate(S):
    t,what=s.split(' ',1)
    if what!=last: runs.append([what,[]]); last=what
    runs[-1][1].append((int(t),i))
print(f,[(r[0],r[1][0][0],len(r[1])) for r in runs])
pick=[]
for what,L in runs:
    if what.startswith('left') or what.startswith('shows') and len(L)>400:
        t0=L[0][0]; nx=-1
        for t,i in L:
            if t-t0>=nx: pick.append((f'LEFT +{t-t0} {what[5:]}',i)); nx=t-t0+90
        continue
    if not what.startswith('shows'): continue
    t0=L[0][0]; k=[x for x in L if x[0]-t0<560][:n-2]+[x for x in L if x[0]-t0>=560][:1]+L[-1:]
    pick+=[(f'+{t-t0} {what[6:]}',i) for t,i in k]
pick=pick[:c*4]
if pick:
    ims=[(t,Image.open(f'{d}/{i:03d}.jpg')) for t,i in pick]; h=round(ims[0][1].height*w/ims[0][1].width)
    O=Image.new('RGB',(c*(w+3),-(-len(ims)//c)*(h+14)),'white'); D=ImageDraw.Draw(O)
    for k,(t,im) in enumerate(ims): O.paste(im.resize((w,h)),((k%c)*(w+3),(k//c)*(h+14))); D.text(((k%c)*(w+3)+2,(k//c)*(h+14)+h+1),t,fill='black')
    O.save(f'{d}/some.jpg',quality=84); print(O.size)
