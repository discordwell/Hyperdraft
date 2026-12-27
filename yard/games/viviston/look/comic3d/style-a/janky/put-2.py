# put-2.py: the six new pictures of batch A into the game's sizes
import numpy as np; from PIL import Image
A='HERE/look/yard/games/viviston/look/art/'
def save(a,n,q=88): a.save(A+n,quality=q,method=6); print(n,a.size)
L=Image.LANCZOS
# seen the other way round in the scene: stored so
a=Image.open('out/finger.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT).resize((700,700),L); save(a,'fight-finger.a.webp')
a=Image.open('out/sleeper.png').convert('RGBA'); b=a.getbbox(); a=a.crop(b); k=720/a.width; save(a.resize((720,round(a.height*k)),L),'sentry-sleeps.webp')
c=np.array(a.getchannel('A')); w=c.sum(1)/255; print('rows', [(y,int(w[y])) for y in range(0,c.shape[0],24)])
a=Image.open('out/paymaster.png').convert('RGBA'); a=a.crop(a.getbbox()); k=720/a.height; save(a.resize((round(a.width*k),720),L),'court-ribbon.a.webp')
a=Image.open('out/mess-hall.png').convert('RGB'); s=a.width/1501; x0,y0,x1,y1=[v*s for v in (188,262,1301,781)]; save(a.crop(tuple(map(round,(x0,y0,x1,y1)))).resize((1000,466),L),'mess-hall.webp')
a=Image.open('out/crew.png').convert('RGB'); save(a,'crew-worn.webp',86)
a=Image.open('out/wilf-window.png').convert('RGB'); save(a.crop((625-478,598-478,625+478,598+478)).resize((440,440),L),'window-wilf.webp')
