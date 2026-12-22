import sys,random,pickle; sys.path.insert(0,".")
from src.table.game import table_game, Setup, GAME_IDS
from src.table.match import Match
from src.table.guest import Seat,Guest
from src.table import thinking
from src.server.routes.table import _guest_played
import time
for gid in sys.argv[1:]:
    rules=table_game(gid); you,foe=rules.first_match(); decks=(you,foe) if rules.seat_for(you)!=1 else (foe,you)
    for person in (True,False):
      for g in (0,1):
        m=Match("t",Setup(gid,decks,1-g if person else None,"regular",3,{},g))
        t=time.time()
        while m.mover in m.bots and time.time()<t+20: m.foe_step()
        if m.mover!=m.guest: continue
        out=[]
        big=0
        for n in range(3):
            if m.mover!=m.guest: break
            if n==0 and person:
                c=Seat(m,Guest("X")); b=time.time(); thinking.think(c,1.5,[(m.legal(m.guest)[0],)])
                b=time.time(); 
                for _ in range(20): thinking.known(c,(m.legal(m.guest)[-1],)*40)
                big=(len(c.weighed[1]),len(pickle.dumps(c.weighed)),round((time.time()-b)/20*1000,2))
            mv=[a for a in m.legal(m.guest) if not a.disabled_reason][-1 if n else 0]; m.act(mv.id,m.guest)
            out.append((mv.id[:14],_guest_played(m), any(s.by=="you" for s in m.now.seen[m.guest])))
        print(gid,"person" if person else "watched",g,out,"weighed lines,bytes,ms:",big,flush=True)
