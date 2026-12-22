"""arena.py botA botB lane lanes seconds [seed]: matches in turn over all 64 ordered pairings, one json line each. A bot: hard, regular, regular;back=1;far=0;moments=theirs+attacked"""
import sys, os, time, json, io, contextlib, gc, random
sys.path[:0]=[os.environ.get("TREE","~/wt/mtg")]
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, bot as BB, worth as W
    from src.ai.mtg.port import PORT
    from src.ai.core.seeds import bot_rng
    from src.ai.core.uncollected import uncollected
from src.engine.types import CardType
from dataclasses import replace
off=uncollected(); off.__enter__()
ba,bb,lane,lanes,secs=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:6]); s0=int(sys.argv[6]) if len(sys.argv)>6 else 1
KILL={n for n,v in W.NOTES.items() if v.when=="kill"}|{"Maelstrom Pulse","Iroh's Demonstration"}
def make(n):
    base,*sets=n.split(";")
    if sets and n not in BB.TIERS:
        kw={}
        for s in sets:
            k,v=s.split("="); kw[k]=tuple(v.split("+")) if k=="moments" else type(getattr(BB.TIERS[base],k))(float(v))
        BB.TIERS[n]=replace(BB.TIERS[base],**kw)
    return lambda seed,deck: lambda seat: BB.Bot(seat,n,bot_rng(seed),deck=deck)
class Spy:
    def __init__(s): s.seen={}
    def __getattr__(s,k): return getattr(PORT,k)
    def legal(s,g,d):
        out=PORT.legal(g,d); st=g.state
        for a in out:
            if a.kind=="cast" and not a.disabled_reason and a.source in st.objects and st.objects[a.source].name in KILL and any(t in st.objects and st.objects[t].controller!=d.seat for t in a.targets):
                s.seen[a.source]=st.turn_number
        return out
ids=list(R._decks()); pairs=[(a,b) for a in ids for b in ids]; random.Random(5).shuffle(pairs)
t_end=time.time()+secs; k=lane-lanes
while time.time()<t_end:
    k+=lanes; a,b=pairs[k%64]; flip=(k//64+k)%2; seed=1000*s0+k
    x,y=(bb,ba) if flip else (ba,bb)
    m=R.build_match(seed,a,b,make(x)(seed,a),make(y)(seed+7,b)); g=m.game
    gc.collect(); gc.freeze(); PORT.start(g); seats=list(m.bots); names=dict(zip(seats,(x,y))); spy={s:Spy() for s in seats}; times={x:[],y:[]}; n=0; bad=None
    while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<80:
        n+=1
        if n%12==0: gc.collect()
        t=time.process_time(); act=m.bots[d.seat].decide(g,d,spy[d.seat]); times[names[d.seat]].append(time.process_time()-t)
        r=PORT.apply(g,act)
        if not r.ok: bad=f"{act.id} {r.reason}"; break
    o=PORT.outcome(g); w=None if o is None or o.winner is None else o.winner
    held=[]; every=0
    if w:
        l=next(s for s in seats if s!=w); last=g.state.turn_number
        hand=[i for i in g.state.zones["hand_"+l].objects]
        held=[g.state.objects[i].name for i in hand if spy[l].seen.get(i,-9)>=last-2]
        every=sum(1 for i in hand if g.state.objects[i].name in KILL)
    print(json.dumps(dict(k=k,a=a,b=b,A=x,B=y,win=w and names[w],bad=bad,turns=g.state.turn_number,held=held,every=every,kills=len({i for i in (spy[seats[0]].seen|spy[seats[1]].seen)}),
        t={q:[round(v,3) for v in sorted(ts)] for q,ts in times.items()})),flush=True)
