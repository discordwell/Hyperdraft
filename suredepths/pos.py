import sys; sys.argv=['x','none']; sys.path.insert(0,'/tmp/suredepths')
from lab import *
from src.cards.depths.fleets import CARDS
from src.engine.depths_core import SURFACE,PERISCOPE,MID,DEEP,CRUSH,Held
def position(decks,hulls,boats,hand,standing,purse,turn):
    """Side 0 to move at the start of a turn. boats: (side, card or "f0"/"f1", depth, hull left, found, loaded)"""
    s=C.new_sea((FLEETS[decks[0]],FLEETS[decks[1]]),1); s.turn=turn
    for n,(side,name,depth,left,found,loaded) in enumerate(boats):
        flag=name in C.FLAG_IDS
        b=s.boats[name] if flag else C.Boat(name if name not in s.boats else f'{name} {n}',CARDS[name],side,depth,n+1,turn-3)
        b.depth,b.damage,b.found,b.known,b.loaded,b.fresh=depth,b.card.hull-left,found,True,loaded,False; s.boats[b.id]=b
    for i in (0,1):
        s.sides[i].hand=[Held(f'{"ab"[i]}h{n}',CARDS[c]) for n,c in enumerate(hand[i])]; s.sides[i].standing=[Held(f'{"ab"[i]}s{n}',CARDS[c]) for n,c in enumerate(standing[i])]; s.sides[i].torpedoes,s.sides[i].sonar=purse[i]
    s._gather_auras(); s.relight(); return s
A=position(('wolfpack','silent'),None,[(0,'f0',MID,15,True,True),(0,'Wolf Cub',MID,1,False,True),(1,'f1',DEEP,2,False,True),(1,'Night Hunter',MID,3,False,False),(1,'Jammer Boat',DEEP,4,False,False)],(('Wolf Admiral','Long Hunter'),()),(('Wolfpack Doctrine',),()),((3,3),(0,0)),13)
B=position(('deep','carrier'),None,[(0,'f0',MID,4,True,True),(0,'Pressure Hull Veteran',PERISCOPE,5,True,True),(0,'Pressure Probe',DEEP,2,True,True),(1,'f1',MID,16,True,False),(1,'Hunter-Killer',SURFACE,2,True,False),(1,'Patrol Bomber',SURFACE,1,True,True),(1,'Fleet Carrier',SURFACE,7,True,True),(1,'Light Carrier',SURFACE,5,True,True)],(('Charge Pattern','Implosion','Triton','Black Demon'),()),(('Twin Screws',),()),((3,2),(0,5)),13)
def turn(kind,start,seed):
    s=start.copy(); b=new_bot(kind,0,seed,False); out=[]; last=s
    while s.winner is None and s.turn==start.turn:
        if C.to_move(s)==0: last=s.copy(); m=ask(b,s); out.append(m.kind+' '+m.source+' '+str(m.targets or m.depth)); C.do(s,m)
        else: C.do(s,T.quick_move(s))
    return s.winner, s.winner is None and dead(last,5000)[1], out
for n,p in (('A',A),('B',B)):
    print(n,'sure',sure(p,5000)[1],'dead if it ends',dead(p,5000)[1])
    for k in ('old:hard','new:hard'):
        for i in range(5): t=time.time(); r=turn(k,p,i); print(' ',k,r,round(time.time()-t,2))
