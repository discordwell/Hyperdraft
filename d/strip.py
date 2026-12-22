import sys,glob
from PIL import Image
w,cols=int(sys.argv[1]),int(sys.argv[2]); box=[float(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 and sys.argv[3]!='-' else None; pick=sys.argv[4:] 
fs=sorted(glob.glob('/tmp/d/shots/film*.jpg')+glob.glob('/tmp/d/shots/film0aim*.png')); 
if pick: fs=[f for f in fs if any(p in f for p in pick)]
ims=[]
for f in fs:
    i=Image.open(f).convert('RGB')
    if box: i=i.crop((int(box[0]*i.width),int(box[1]*i.height),int(box[2]*i.width),int(box[3]*i.height)))
    ims.append(i.resize((w,int(i.height*w/i.width))))
h=ims[0].height; rows=-(-len(ims)//cols); o=Image.new('RGB',(cols*(w+6),rows*(h+6)))
for n,i in enumerate(ims): o.paste(i,((n%cols)*(w+6),(n//cols)*(h+6)))
o.save('/tmp/d/shots/a.png'); print(len(ims),o.size,[f.split('film')[1][:5] for f in fs])
