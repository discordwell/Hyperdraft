import sys; sys.path.insert(0,'~/wt/wiki-frame')
from src.cards.depths.fleets import FLEETS, card
from src.engine import depths_core as C
M=C.Move
def sea(a,b,me=0):
    s=C.new_sea((FLEETS[a],FLEETS[b]),1)
    if me==1: C.do(s,M('end'))
    s.events=[]; s.sides[0].torpedoes=s.sides[1].torpedoes=s.sides[0].sonar=s.sides[1].sonar=10
    return s
def put(s,side,name,d,fresh=False):
    b=s.put(side,card(name),d); b.fresh=fresh; return b
def give(s,side,name):
    h=C.Held('x'+name,card(name)); s.sides[side].hand.append(h); return h.id
def ev(s): print([ {k:v for k,v in e.items() if k in('kind','target','n','by','source')} for e in s.events]); s.events=[]
print('star shell + HK'); s=sea('carrier','deep'); put(s,0,'Hunter-Killer',0); b=put(s,1,'Triton',2); C.do(s,M('play',give(s,0,'Star Shell'),(2,))); ev(s); print('flag',s.boats['f1'].left,b.left)
print('sweep + HK flag'); s=sea('carrier','deep'); put(s,0,'Hunter-Killer',0);put(s,0,'Hunter-Killer',0); C.do(s,M('look',targets=('f1',))); print('flag',s.boats['f1'].left)
print('decoy lit'); s=sea('carrier','silent'); d=put(s,1,'Rubber Decoy',1); C.do(s,M('play',give(s,0,'Star Shell'),(1,))); print(d.id in s.boats,s.sides[0].sonar); a=put(s,0,'Pressure Probe',1); C.do(s,M('fire',a.id,(d.id,))); print(s.shot, d.id in s.boats, s.sides[0].sonar)
print('decoy guards dark'); s=sea('wolfpack','silent'); d=put(s,1,'Rubber Decoy',2); s.find(s.boats['f1']); C.do(s,M('fire','f0',('f1',))); print([m for m in C.moves(s)]); C.do(s,M('guard',d.id,('f0',))); print(d.id in s.boats,s.sides[0].sonar)
print('crash boat guard'); s=sea('wolfpack','carrier'); c=put(s,1,'Crash Boat',0); f=s.boats['f0'];  a=put(s,0,'Coastal Raider',0); C.do(s,M('fire',a.id,(c.id,))); print(C.moves(s)); C.do(s,M('guard',c.id,(a.id,))); print('raider alive',a.id in s.boats,'crash alive',c.id in s.boats)
print('doctrine+twin+dive order'); s=sea('deep','carrier'); s.sides[0].standing+= [C.Held('q',card('Crush-Depth Doctrine')),C.Held('q2',card('Twin Screws'))]; b=put(s,0,'Black Demon',2); C.do(s,M('dive',b.id,depth=3)); print('flag',s.boats['f1'].left, 'sonar',s.sides[0].sonar)
C.do(s,M('dive','f0',depth=3)); print('flag',s.boats['f1'].left)
print('blacksea'); s=sea('silent','carrier'); s.sides[0].standing+=[C.Held('q',card('Black Sea Doctrine'))]; put(s,0,'Stalker',3); C.do(s,M('end')); print('flag',s.boats['f1'].left)
print('umbra'); s=sea('silent','carrier'); b=put(s,0,'Snorkel Boat',3); print(s.power(b)); b.found=True; print(s.power(b))
print('phantom'); b=put(s,0,'Phantom',3); print(b.known, s.power(b))
print('wolf doctrine x2 third shot'); s=sea('wolfpack','carrier'); s.sides[0].standing+=[C.Held('q',card('Wolfpack Doctrine'))]*2; s.sides[0].shots=2; b=put(s,0,'Wolf Cub',1); print(s.power(b))
print('kill as guard: ace'); s=sea('carrier','wolfpack'); a=put(s,1,'The Ace',0); d=put(s,0,'Drone',0); C.do(s,M('fire',d.id,(a.id,))); print(C.moves(s)); C.do(s,M('guard',a.id,(d.id,))); print('loaded',a.loaded)
print('ditch aurora drone'); s=sea('carrier','deep'); s.sides[0].torpedoes=1; d=put(s,0,'Recon Drone',0); s.find(s.boats['f1']); C.do(s,M('play',give(s,0,'Ditching Run'),(d.id,'f1'))); print(s.sides[0].torpedoes,s.boats['f1'].left)
print('triton guards'); 
for r in (1,4,7,10,13): print(r,(r-1)//3)
s=sea('wolfpack','carrier'); s.sides[0].library=[]; C.do(s,M('end')); C.do(s,M('end')); print('empty deck winner',s.winner)
print('light carrier full'); s=sea('carrier','deep'); put(s,0,'Light Carrier',0); [put(s,0,'Drone',0) for _ in range(5)]; n=len(s.of(0)); C.do(s,M('end')); C.do(s,M('end')); print(n,len(s.of(0)))
print('implosion w demon'); s=sea('deep','carrier'); b=put(s,0,'Triton',4); C.do(s,M('play',give(s,0,'Implosion'),(b.id,))); print(s.boats['f1'].left)
print('listening post, launch at depth'); s=sea('wolfpack','silent'); p=put(s,1,'Listening Post',2); print([m.kind for m in C.moves(s)][:3]); C.do(s,M('launch',give(s,0,'The Ace'),(),2)); b=s.boats['xThe Ace']; print(b.found,b.loaded)
print('shadow vector'); s=sea('deep','carrier'); b=put(s,0,'Shadow Vector',1); s.find(s.boats['f1']); C.do(s,M('fire',b.id,('f1',))); C.do(s,M('let')) if s.shot else 0; print(b.loaded); C.do(s,M('rise',b.id,depth=0)); print(b.loaded)
