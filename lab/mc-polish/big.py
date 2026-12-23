"""big.py <film> <out> <from ms> <to ms> <cols> <w> [x0 y0 x1 y1]: whole pictures of a stretch of a film, ms from its beginning"""
import sys,json; from PIL import Image,ImageDraw
n,out,a,b,cols,w=sys.argv[1:7]; a,b,cols,w=map(int,(a,b,cols,w)); d=f'out/{n}'; f=json.load(open(d+'/film.json')); fs=[x for x in f['frames'] if a<=x[0]<=b]
box=list(map(float,sys.argv[7:11])) or [0,0,1,1]; W,H=Image.open(d+'/'+fs[0][1]).size; bx=(int(W*box[0]),int(H*box[1]),int(W*box[2]),int(H*box[3])); h=w*(bx[3]-bx[1])//(bx[2]-bx[0])
o=Image.new('RGB',(cols*(w+4),-(-len(fs)//cols)*(h+14)),'white'); dr=ImageDraw.Draw(o)
for k,(ms,p,*_) in enumerate(fs):
    x,y=(k%cols)*(w+4),(k//cols)*(h+14); o.paste(Image.open(d+'/'+p).convert('RGB').crop(bx).resize((w,h),Image.LANCZOS),(x,y)); dr.text((x+2,y+h+1),str(ms),fill='black')
o.save(out,quality=88); print(len(fs),o.size)
