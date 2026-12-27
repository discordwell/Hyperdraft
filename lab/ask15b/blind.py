import random,sys
from src.table.game import table_game, Setup
from src.ai.core.fork import fork_for_seat
from src.wiki.entries import QUESTIONS
import importlib,time
def look(gid, level, n=6, seed=5):
    G=table_game(gid); a,b=G.first_match()
    s=G.seat_for(a); 
    dealt=G.deal(Setup(game=gid,decks=(a,b) if s in (None,0) else (b,a),you=None,level=level,seed=seed))
    game=dealt.game; P=G.port; same=tot=0; cls=None
    t=time.time()
    for i in range(60):
        d=P.decision(game) if hasattr(P,'decision') else None
        if d is None: break
        moves=P.legal(game,d) if hasattr(P,'legal') else []
        if len(moves)>1:
            picks=[]
            for k in (1,2,3):
                w=fork_for_seat(game,d.seat,P,random.Random(k))
                bot=G.bot(d.seat,(a if d.seat==dealt.seats[0] else b),level,7)
                dd=P.decision(w)
                picks.append(bot.decide(w,dd,P).id)
            tot+=1; same+=len(set(picks))==1
            if tot>=n: break
        act=dealt.bots[d.seat].decide(game,d,P); r=P.apply(game,act)
    print(gid,level,same,'of',tot,round(time.time()-t,1),'s')
for g in sys.argv[2:] or QUESTIONS['games']:
    try: look(g,sys.argv[1])
    except Exception as e: print(g,type(e).__name__,str(e)[:200])
