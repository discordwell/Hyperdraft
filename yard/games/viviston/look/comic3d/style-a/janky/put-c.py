# put-c.py: event paintings into the game: out/event-ID.png -> look/art/event-NAME.webp
import os,sys; from PIL import Image
A='HERE/look/yard/games/viviston/look/art/'
for id,src,file,q in (('dinner','event-dinner','event-dinner',82),('bet','event-bet-2','event-bet',80),('directions','event-directions-3','event-directions',82),('pilot','event-pilot','event-pilot',84),('trial','event-trial-2','event-trial',82),('knocking','event-knocking','event-knocking',82),('wilfBack','event-wilfBack-2','event-wilf-back',82),('wages','event-wages','event-wages',80),('asleep','event-asleep-3','event-asleep',82),('school','event-school','event-school',82)):
    p=f'out/{src}.png'; p=p if os.path.exists(p) else f'out/event-{id}.png'
    if not os.path.exists(p): print('not yet',id); continue
    a=Image.open(p).convert('RGB'); a.save(A+file+'.webp',quality=q,method=6); print(id,a.size,os.path.getsize(A+file+'.webp')//1000,'KB')
