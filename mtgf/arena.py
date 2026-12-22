"""arena.py botA botB games [seed0] [deckA,deckB|all]: seat-swapped pairs; bots: hard regular old oldreg legacy"""
import sys, os, time, random, collections, json
sys.path[:0]=[os.environ.get("TREE","~/wt/mtg"),"/tmp/mtg/old"]
import io, contextlib, gc
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R
    from src.ai.mtg.port import PORT
    from src.ai.core.bench import Meter
    from src.ai.core.seeds import bot_rng
if os.environ.get("REG"):
    from src.ai.mtg import bot as BB
    v=os.environ["REG"].split(","); BB.TIERS["regular"]=BB.Tier(*(float(x) if "." in x else int(x) for x in v))
ba,bb,games=sys.argv[1],sys.argv[2],int(sys.argv[3]); s0=int(sys.argv[4]) if len(sys.argv)>4 else 0
ids=list(R._decks())
def make(n):
    if n in("old","oldreg"):
        from oldbot.bot import Bot
        return lambda seed,deck: lambda seat: Bot(seat,"hard" if n=="old" else "regular",bot_rng(seed),deck=deck)
    return R.BOTS[n]
pairs=[(a,b) for i,a in enumerate(ids) for b in ids[i+1:]]
if len(sys.argv)>5 and sys.argv[5]!="all":
    q=sys.argv[5].split(","); pairs=[tuple(next(i for i in ids if x in i) for x in p.split("-")) for p in q]
rng=random.Random(5); rng.shuffle(pairs)
won=0; cpu=collections.Counter(); calls=collections.Counter(); T=0; byd=collections.defaultdict(lambda:[0,0]); 
for k in range(games):
    a,b=pairs[(s0+k//2)%len(pairs)]; seed=1000*s0+k//2
    if ba==bb: seed=1000*s0+500+k; a,b=(a,b) if k%2==0 else (b,a)
    x,y=(ba,bb) if k%2==0 else (bb,ba)
    m=R.build_match(seed,a,b,make(x)(seed,a),make(y)(seed+7,b)); g=m.game; setattr(getattr(g.state,"options",g),"auto_resolve_triggers",False)
    gc.collect(); gc.freeze(); gc.disable(); PORT.start(g); seats=list(m.bots); m.bots={q:(b_ if hasattr(b_,'decide') else R._Legacy(b_)) for q,b_ in m.bots.items()}; n=0; legacy=False
    try:
        while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<80:
            n+=1; n%12 or gc.collect(); who=x if d.seat==seats[0] else y
            t=time.process_time(); act=m.bots[d.seat].decide(g,d,PORT); cpu[who]+=time.process_time()-t; calls[who]+=1
            r=PORT.apply(g,act)
            if not r.ok:
                if who.startswith('legacy') and n<2900: PORT.apply(g,next((q for q in PORT.legal(g,d) if q.id=='pass'),PORT.legal(g,d)[0])); continue
                print("REFUSED",who,d,act.id,act.label,r.reason); break
    except Exception as e:
        import traceback; traceback.print_exc(); print("CRASH",k,a,b); continue
    o=PORT.outcome(g); T+=g.state.turn_number
    w=None if o is None or o.winner is None else seats.index(o.winner)
    s=.5 if w is None else float((x,y)[w]==ba and ((w==0)==(k%2==0)))
    if ba==bb: s=float(w==0) if w is not None else .5
    won+=s; 
    if w is not None: byd[(a,b)[w]][0]+=1; byd[(a,b)[1-w]][1]+=1
    casts=R.casts(m); print(json.dumps(dict(k=k,a=a,b=b,seed=seed,A=x,B=y,win=w,by=o and o.cause,turns=g.state.turn_number,score=s,casts=casts,cpu={q:round(v,1) for q,v in cpu.items()})),flush=True)
print(f"{ba} v {bb}: {won}/{games} = {won/games:.2f}  turns {T/games:.1f}  cpu/turn", {q:round(v/max(1,T/2),2) for q,v in cpu.items()})
print({k[-24:]:v for k,v in byd.items()})
