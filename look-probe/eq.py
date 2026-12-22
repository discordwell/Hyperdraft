# how often does the match move on while the page's list of steps stays as long as it was?
import random,time,sys
from src.table.game import Setup,table_game,GAME_IDS
from src.table.match import Match
t0=time.time()
for g in GAME_IDS:
    r=table_game(g)
    if not r: continue
    a,b=r.first_match(); same=turn=n=0; t=time.time(); seed=0
    while time.time()-t<7:
        seed+=1; at=r.seat_for(a); at=0 if at is None else at
        try: m=Match('0'*16,Setup(g,(a,b) if at==0 else (b,a),at,'regular',seed,{},1-at))
        except Exception as e: print(g,'open',type(e).__name__,e); break
        rnd=random.Random(seed); was=m.now
        for _ in range(150):
            if m.ended or time.time()-t>7: break
            mv=[x for x in m.now.moves if not x.disabled_reason]; s=m.mover; m.act(rnd.choice(mv).id,s); n+=1
            if m.now is not was and len(m.now.seen[m.you])==len(was.seen[m.you]): same+=1; turn+=m.now.mover!=was.mover
            was=m.now
    print(g,'moves',n,'no new step for the page',same,'and the mover changed',turn)
