import os,sys
from PIL import Image, ImageDraw
D=sys.argv[1]; fs=sorted(os.listdir(D)); S=(460,300); N=int(sys.argv[3]) if len(sys.argv)>3 else 16
for k in range(0,len(fs),N):
    b=fs[k:k+N]; o=Image.new('RGB',(S[0]*4,S[1]*((len(b)+3)//4)),(40,120,130))
    for i,f in enumerate(b):
        im=Image.open(f'{D}/{f}').convert('RGBA'); w,h=im.size; im.thumbnail((S[0]-10,S[1]-24)); x,y=(i%4)*S[0]+5,(i//4)*S[1]+20
        o.paste(im,(x,y),im); ImageDraw.Draw(o).text((x,y-16),f'{f} {w}x{h}',fill='yellow')
    o.save(f'{sys.argv[2]}{k//N}.jpg',quality=82)
