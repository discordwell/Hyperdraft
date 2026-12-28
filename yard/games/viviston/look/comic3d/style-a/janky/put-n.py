# put-n.py: the captain and the sentry with their manes, at the place and in the size of the pictures before
from PIL import Image
A='HERE/look/yard/games/viviston/look/art/'
import os,shutil
for n,src in (('captain-beaten.a','captain-2'),('who-sentry.a','sentry-back-2')):
    if not os.path.exists(f'before/{n}.webp'): shutil.copy(A+n+'.webp',f'before/{n}.webp')
    old=Image.open(f'before/{n}.webp').convert('RGBA'); new=Image.open(f'out/{src}.png').convert('RGBA'); ob,nb=old.getchannel('A').point(lambda v:255*(v>40)).getbbox(),new.getchannel('A').point(lambda v:255*(v>40)).getbbox(); new=new.crop(nb)
    k=min((ob[2]-ob[0])/new.width,(old.height-0)/new.height) if n[0]=='c' else (ob[3]-ob[1])/new.height
    w,h=round(new.width*k),round(new.height*k); o=Image.new('RGBA',old.size); x=ob[0] if n[0]=='c' else (ob[0]+ob[2]-w)//2; y=ob[3]-h; o.alpha_composite(new.resize((w,h),Image.LANCZOS),(max(0,x),max(0,y))); o.save(A+n+'.webp',quality=88,method=6); print(n,old.size,ob,(w,h),(x,y),os.path.getsize(A+n+'.webp')//1000)
s=Image.open(A+'who-sentry.a.webp').convert('RGBA'); f=Image.open(A+'face-blanketBack.a.webp'); print(f.size,f.mode)
