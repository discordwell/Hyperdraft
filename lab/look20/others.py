from base import *
from collections import Counter
from src.ai.core.fork import fork_for_seat
gid=sys.argv[1]; R=table_game(gid); r=random.Random(int(sys.argv[2])); end=time.time()+48; th=[]; st=[]; n=Counter()
ds=[d.id for d in R.decks()]
if gid=="pokemon":
    from src.ai.pokemon import win; from src.ai.pokemon.port import SEATS as S
    W=lambda g,s: g.mover==S.index(s) and g.phase!="setup" and win.winning(g,S.index(s),1500)
if gid=="yugioh":
    from src.ai.yugioh import win; W=lambda g,s: win.winning(g.duel,2000)[0]
if gid=="minecraft":
    from src.ai.minecraft import win; from src.ai.minecraft.port import SEATS as S
    W=lambda g,s: win.winning(win.seen(g.world,S.index(s)),6000)
wt=[]; ex=None
while time.time()<end:
    a=r.choice(ds); b=r.choice([x for x in ds if R.seat_for(x)!=R.seat_for(a) or R.seat_for(x) is None])
    try: m=Match("y",Setup(gid,(a,b),1,"hard" if r.random()<.5 else "regular",r.randrange(10**6),{},0))
    except Exception as e: print("deal",repr(e)[:200]); continue
    s=Seat(m,Guest("AAAA-BBBB")); bot=R.bot(s.seat,a,"regular",1); fb=R.bot(m.you,b,"hard",2)
    for _ in range(300):
        if m.ended or time.time()>end: break
        d=R.port.decision(m.game)
        if s.mine and r.random()<.12 and s.worth_thinking():
            t=time.time(); thinking.think(s,4.0); th.append((round(time.time()-t,2),a,b,len(m.log)))
        if "live" not in ROOT and s.mine and m.ask(s.seat)=="main":
            try:
                t=time.time(); one=W(m.game,s.seat); wt.append(time.time()-t); n["seen"]+=1; n["win"]+=bool(one)
                two=W(fork_for_seat(m.game,s.seat,R.port,random.Random(5)),s.seat)
                if one!=two: n["DIFFERENT"]+=1; ex=ex or (one,two)
            except Exception as e: n[repr(e)[:80]]+=1
        t=time.time()
        try: x=(bot if s.mine else fb).decide(m.game,d,R.port).id
        except Exception as e: print("BOT",repr(e)[:200]); break
        st.append((round(time.time()-t,2),s.mine,m.mover))
        m.act(x,m.mover)
print(ROOT[-11:],gid,"think4 max",sorted(th,key=lambda q:-q[0])[:2],len(th),"decide max",sorted(st,key=lambda q:-q[0])[:2],"win max",max(wt or [0]),dict(n),ex)
