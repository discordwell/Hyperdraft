import sys,re,subprocess
from PIL import Image
name,w,h,cw,n,lo,hi,out,*crop=sys.argv[1:]
fs=subprocess.run(f"find shots -name '{name}-[mp]*.jpg' -mmin -6 | sort",shell=True,capture_output=True,text=True).stdout.split()
key=lambda f:(1 if '-p' in f.split('/')[-1][len(name):] else -1)*int(re.search(r'(\d+)\.jpg',f)[1])
fs=[f for f in sorted(fs,key=key) if int(lo)<key(f)<int(hi)]
n=int(n); pick=[fs[round(i*(len(fs)-1)/(n-1))] for i in range(n)] if len(fs)>n else fs
print(len(fs),[key(f) for f in pick])
ims=[Image.open(f).convert('RGB') for f in pick]
if crop: ims=[i.crop(tuple(map(int,crop))) for i in ims]
cw=int(cw); ch=int(ims[0].height*cw/ims[0].width); cols=int(w); S=Image.new('RGB',(cw*cols,ch*-(-len(ims)//cols)))
for i,m in enumerate(ims): S.paste(m.resize((cw,ch)),((i%cols)*cw,(i//cols)*ch))
S.save(out)
