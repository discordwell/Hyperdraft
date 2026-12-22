import json, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
P='~/pictures/assets/card_art/depths/submarine_fleet/'; OUT='/tmp/dp/out/'
import os; os.makedirs(OUT+'hulls',exist_ok=True)
def screen(a,n):  # as painting it over itself in screen mode, n times doubled
    return 1-np.power(np.clip(1-a,0,1),2**n)
J=json.load(open('/tmp/dp/hulls/hulls.json'))
LONG=dict(escort_frigate=.66,heavy_cruiser_escort=.74,coastguard_cutter=.66,coastal_raider=.62,fleet_carrier_hiryu=.86,light_carrier_shoho=.78,black_sea_veteran=.96,wolf_at_the_door=1.02,coelacanth_class=1.15,triton_class=1.26,submersion_veteran=.72,bathyscaphe_mite=.5,frogman_squad=.86,steam_pinnace=.9,echo_repeater=.64,diesel_whisper=.67,pack_runner=.78,u_class_stalker=.82,u_boat_wolf_cub=.4,decoy_buoy=.46,pilot_cadet=.46,bottom_crawler_probe=.5,anti_sub_drone=.44,patrol_bomber=.4,sonar_buoy=.16,recon_drone=.36,saber_strike_drone=.34,crash_boat_pilot=.44)
for k,m in J.items():
    m['long']=LONG.get(k,m['long']); m['line']=.80 if k=='coastguard_cutter' else m['line']
    im=Image.open(f'/tmp/dp/hulls/{k}.webp').convert('RGBA'); a=np.asarray(im,float)/255
    s=a[...,3]>.8; lum=(a[...,:3]@[.3,.59,.11])[s]; mean=lum.mean()
    n=float(np.clip(math.log2(math.log(1-.36)/math.log(1-min(mean,.35))),.0,2.9))
    a[...,:3]=screen(a[...,:3],n)
    w=min(m['w'],max(320,int(m['long']*760)))
    o=Image.fromarray((a*255).clip(0,255).astype(np.uint8),'RGBA')
    if w<m['w']: o=o.resize((w,round(m['h']*w/m['w'])),Image.LANCZOS)
    o.save(f'{OUT}hulls/{k}.webp',quality=82,method=6); m['w'],m['h']=o.size
    print(k,round(mean,3),round(n,2),o.size)
def load(n): return np.asarray(Image.open(P+n+'.png').convert('RGB').resize((1254,1254)),float)/255
def save(a,n,q=80,size=None):
    im=Image.fromarray((a*255).clip(0,255).astype(np.uint8)); 
    if size: im=im.resize(size,Image.LANCZOS)
    im.save(OUT+n+'.webp',quality=q,method=6); print(n,im.size,os.path.getsize(OUT+n+'.webp'))
save(screen(load('strike_group_bonsai')[:376],.75)[:,::-1],'sky',84)
save(screen(load('snorkel_stalker')[:250],1.8),'waves',78)
save(screen(load('scuba_saboteur')[852:],.8),'bed',78)
def dial(n,cx,cy,rx,ry,rot,lift,out,px=300):
    im=Image.fromarray((screen(load(n),lift)*255).astype(np.uint8)); s=1.254; k=px*2
    # sample a turned ellipse into a circle
    yy,xx=np.mgrid[0:k,0:k]; u=(xx+.5)/k*2-1; v=(yy+.5)/k*2-1
    c,sn=math.cos(rot*.2),math.sin(rot*.2); u,v=u*c+v*sn,-u*sn+v*c
    X=u*rx; Y=v*ry; c,sn=math.cos(rot),math.sin(rot); X,Y=X*c+Y*sn,-X*sn+Y*c
    X=((X+cx)*s).clip(0,1253).astype(int); Y=((Y+cy)*s).clip(0,1253).astype(int)
    a=np.asarray(im)[Y,X]; m=Image.new('L',(k,k),0); ImageDraw.Draw(m).ellipse((2,2,k-3,k-3),fill=255)
    o=Image.fromarray(np.dstack([a,np.asarray(m)]),'RGBA').resize((px,px),Image.LANCZOS); o.save(OUT+out+'.webp',quality=86,method=6); print(out,os.path.getsize(OUT+out+'.webp'))
dial('whisper_below',787,522,104,124,0,.5,'glass'); dial('brace_for_impact',385,446,248,378,-.24,.9,'gauge')
t='200 462 290 466 274 440 278 365 305 365 330 416 380 412 378 370 415 370 426 418 500 450 600 480 700 510 780 545 850 590 900 650 915 700 905 770 870 820 800 855 730 855 660 825 600 770 500 690 420 630 350 580 305 540 290 507 222 510 222 490'.split()
pts=[(float(t[i])*1.254*2,float(t[i+1])*1.254*2) for i in range(0,len(t),2)]
m=Image.new('L',(2508,2508),0); ImageDraw.Draw(m).polygon(pts,fill=255); m=m.resize((1254,1254),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3))
im=Image.fromarray(np.dstack([(screen(load('spare_torpedo'),1.7)*255).astype(np.uint8),np.asarray(m)]),'RGBA').rotate(math.degrees(.44),Image.BICUBIC,expand=True)
b=im.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox(); im=im.crop(b); im=im.resize((420,round(im.size[1]*420/im.size[0]*.82)),Image.LANCZOS); im.save(OUT+'torpedo.webp',quality=86); print('torpedo',im.size)
json.dump(J,open(OUT+'hulls/hulls.json','w'),separators=(',',':'))
