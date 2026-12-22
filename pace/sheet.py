import sys,glob
from PIL import Image,ImageDraw
d,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); per=int(sys.argv[4]) if len(sys.argv)>4 else 12; step=int(sys.argv[5]) if len(sys.argv)>5 else 2
fs=sorted(glob.glob(f'{d}/[0-9]*.jpg'))[1::step]
for k in range(0,len(fs),per):
    ims=[]
    for f in fs[k:k+per]:
        im=Image.open(f); im=im.resize((w,round(im.height*w/im.width))); t=(int(f[-7:-4])+1)*0.125
        dr=ImageDraw.Draw(im); dr.rectangle((0,0,46,14),fill='black'); dr.text((3,1),f'{t:.2f}s',fill='yellow'); ims.append(im)
    h=ims[0].height; rows=(len(ims)+cols-1)//cols
    s=Image.new('RGB',(w*cols,h*rows))
    for i,im in enumerate(ims): s.paste(im,((i%cols)*w,(i//cols)*h))
    s.save(f'{d}/sheet{k//per}.jpg',quality=80)
print(len(fs))
