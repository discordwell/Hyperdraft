from PIL import Image
import sys
S='~/lab/scp-7/shots/fan-'; w0=sys.argv[2]; rows=[]
for n in sys.argv[3:]:
    i=Image.open(f'{S}{n}-{w0}.png').convert('RGB'); w,h=i.size; rows.append(i.crop((int(w*.4),int(h*.72),int(w*.83),h)) if int(w0)>1000 else i.crop((0,int(h*.8),w,h)))
W=max(r.width for r in rows); m=(len(rows)+1)//2; a=Image.new('RGB',(W*2+10,(rows[0].height+10)*m),(255,0,255))
for k,r in enumerate(rows): a.paste(r,((k//m)*(W+10),(k%m)*(r.height+10)))
a.thumbnail((2000,2000)); a.save('~/lab/scp-7/'+sys.argv[1])
