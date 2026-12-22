import sys,time,random,threading,asyncio,os
sys.path.insert(0,sys.argv[1]); os.chdir(sys.argv[1])
import src.engine.hearthstone_core as C, src.ai.hearthstone.master as MM
print("compiled" if C.__file__.endswith(".so") else "plain", MM.__file__[-30:])
from src.table.game import table_game, Setup
from src.table.match import Match
from src.table.guest import Seat, Guest
from src.table.thinking import think
import faulthandler; faulthandler.enable()
r=table_game("hearthstone"); D=[d.id for d in r.decks()]
gaps=[];stop=False
def tick():
    last=time.perf_counter()
    while not stop:
        time.sleep(0.001); n=time.perf_counter(); gaps.append(n-last); last=n
def digest(m): 
    g=m.game.core; return repr(r.port.facts(m.game))+repr(m.board(seat=m.seats[0]))+repr(m.board(seat=m.seats[1]))+str(m.ids.n)
T=threading.Thread(target=tick); T.start()
th=[];tl=[];bad=0;t0=time.time();err=[];bots=[]
from src.table import thinking
for seed in range(60):
    if time.time()-t0>200: break
    rng=random.Random(seed); m=Match("a"*16,Setup("hearthstone",(rng.choice(D),rng.choice(D)),None,"hard",seed,{},0)); c=Seat(m,Guest("X")); n=0
    while m.ended is None and n<300 and time.time()-t0<210:
        n+=1
        if m.bot_to_move:
            t=time.time(); m.foe_step(); bots.append(time.time()-t); continue
        l=[x for x in m.legal(m.guest) if not x.disabled_reason]
        if rng.random()<.12:
            own=[]
            for _ in range(4):
                say=[];
                for _ in range(40):
                    here=m.moves_after(say,m.guest) if say else l
                    here=[x for x in here if not x.disabled_reason]
                    if not here: break
                    nx=[x for x in here if x.kind!="end"] or here
                    say.append(rng.choice(nx).id)
                own.append(tuple(m.ahead(say,m.guest)["moves"]))
            before=digest(m)
            for w in own:
                t=time.perf_counter()
                try: r.try_line(m.game,m.guest,w,n)
                except Exception as e: err.append(repr(e))
                tl.append((time.perf_counter()-t,len(w)))
            t=time.time()
            try: think(c,4.0,own)
            except Exception as e: err.append("think "+repr(e))
            th.append(time.time()-t); bad+=digest(m)!=before
        m.act(rng.choice(l).id,m.guest)
stop=True;T.join()
gaps.sort()
print("try_line n",len(tl),"max",max(tl),"think max %.1f mean %.1f n %d"%(max(th),sum(th)/len(th),len(th)),"true match changed",bad,"errors",len(err),set(err))
print("bot step max %.1f"%max(bots),"other threads stood still: max %.3f s, 99.9%% %.3f, over .1s: %d"%(gaps[-1],gaps[int(len(gaps)*.999)],sum(g>.1 for g in gaps)))
