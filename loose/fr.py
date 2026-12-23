from PIL import Image
import glob,sys
r='~/wt/mend2-clankers/shots/c-fresh-'
d=[Image.open(f) for f in sorted(glob.glob(r+'desk/*.jpg'))[1:]]; p=[Image.open(f) for f in sorted(glob.glob(r+'phone/*.jpg'))[1:]]
d=[i.resize((900,int(i.height*900/i.width))) for i in d][:4]; p=[i.resize((350,int(i.height*350/i.width))) for i in p][:5]
s=Image.new('RGB',(900*2,d[0].height*2+p[0].height)); [s.paste(i,((k%2)*900,k//2*d[0].height)) for k,i in enumerate(d)]; [s.paste(i,(k*355,2*d[0].height)) for k,i in enumerate(p)]; s.save('/tmp/fresh-c.jpg'); print(s.size)
