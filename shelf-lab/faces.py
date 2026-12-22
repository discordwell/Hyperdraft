import urllib.request as u, sys, json
from PIL import Image, ImageDraw
import io
P={'mtg':['mtg/art/Nova%20Hellkite','mtg/art/Sentinel%20of%20the%20Nameless%20City','mtg/art/Ouroboroid','mtg/art/Doomsday%20Excruciator','mtg/art/Marang%20River%20Regent'],
'yugioh':['ygo/2460565.jpg','ygo/73125233.jpg','ygo/89631139.jpg','ygo/72989439.jpg'],
'pokemon':['pokemon/sv3-223','pokemon/sv1-244','pokemon/sv2-261'],
'depths':['card/depths/submarine_fleet/pack_leader_u_99.png','card/depths/submarine_fleet/type_xxi_phantom.png','card/depths/submarine_fleet/light_carrier_shoho.png','card/depths/submarine_fleet/triton_class.png'],
'scp':['scp/goi/goi-hero-serpent-speaker-ilya.png','scp/kbo/kbo-hero-warden-vela-cross.png','scp/eth/eth-hero-sister-redline.png','scp/oar/oar-hero-captain-nora-rem.png'],
'clankers':['clankers/CLAN/heavy_assembly.png','clankers/CLAN/vault_chassis.png','clankers/CLAN/hum_swarm_alpha.png','clankers/CLAN/subroutine_core.png']}
import glob,os,random
R=os.path.expanduser('~/pictures/assets/card_art/')
random.seed(3)
mc=sorted(glob.glob(R+'minecraft/*.png')); fi=sorted(glob.glob(R+'finance/fina/**/*.png',recursive=True))
P['minecraft']=['card/'+os.path.relpath(x,R) for x in random.sample(mc,8)]
P['finance']=['card/'+os.path.relpath(x,R) for x in fi if any(k in x for k in('bull','bear','shark','cat','vulture','cheetah'))][:8] or ['card/'+os.path.relpath(x,R) for x in random.sample(fi,8)]
s=Image.new('RGB',(8*200,len(P)*216),'white'); d=ImageDraw.Draw(s)
for r,(g,l) in enumerate(P.items()):
    for c,a in enumerate(l):
        try: im=Image.open(io.BytesIO(u.urlopen(f'http://127.0.0.1:8131/api/pic/{a}?w=320',timeout=60).read())).convert('RGB')
        except Exception as e: d.text((c*200,r*216),str(e)[:30],fill='red'); print(a,e); continue
        im.thumbnail((200,200)); s.paste(im,(c*200,r*216+14)); d.text((c*200+2,r*216+1),a.split('/')[-1][:32],fill='black')
s.save('sheet-faces.jpg',quality=85)
print(len(mc),len(fi)); print([os.path.basename(x) for x in fi][:150]); print([os.path.basename(x) for x in mc])
