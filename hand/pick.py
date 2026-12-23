import sys
from PIL import Image
d,crop,w=sys.argv[1],[float(x) for x in sys.argv[2].split(',')],int(sys.argv[3]); ns=[int(x) for x in sys.argv[4].split(',')]; cols=int(sys.argv[5]) if len(sys.argv)>5 else 3
ims=[]
for n in ns:
    im=Image.open(f'{d}/{n:03d}.jpg'); im=im.crop((int(im.width*crop[0]),int(im.height*crop[1]),int(im.width*crop[2]),int(im.height*crop[3]))); ims.append(im.resize((w,round(im.height*w/im.width))))
h=ims[0].height; R=-(-len(ims)//cols); O=Image.new('RGB',(cols*(w+4),R*(h+4)),'white')
for i,im in enumerate(ims): O.paste(im,((i%cols)*(w+4),(i//cols)*(h+4)))
O.save(f'{d}/pick.jpg',quality=85); print(O.size)
