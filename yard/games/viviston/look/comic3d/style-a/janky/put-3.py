# put-3.py: the six paintings into the game, and their small faces tried
from PIL import Image; import os
A='HERE/look/yard/games/viviston/look/art/'
S={'bernadette-home':(1672,941,(.4985,.066,.13)),'bernadette-work':(941,1672,(.5,.79,.3)),'tam':(1536,1024,(.503,.262,.27)),'colin':(933,1400,(.19,.165,.3)),'junho':(933,1400,(.24,.32,.24)),'szabo':(1254,1254,(.487,.245,.44))}
o=Image.new('RGB',(6*230,230),(60,60,60))
for i,(n,(w,h,(x,y,d))) in enumerate(S.items()):
    a=Image.open(f'out/who-{n}.png').convert('RGB'); print(n,a.size,(w,h)); a=a.resize((w,h),Image.LANCZOS); a.save(A+f'who-{n}.webp',quality=84,method=6); print(os.path.getsize(A+f'who-{n}.webp')//1000,'KB, was',os.path.getsize(f'before/who-{n}.webp')//1000)
    s=round(d*w); X,Y=round(x*w-s/2),round(y*w-s/2); o.paste(a.crop((X,Y,X+s,Y+s)).resize((224,224),Image.LANCZOS),(i*230,0))
o.save('look.png')
