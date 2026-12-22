"""arena.py botA botB games seed0 [pairs|all|deck:x]  -- one line of JSON a match. TREE = the tree to run. Each pairing in turn, seats swapped.
bots: hard, regular, or hard:nodes=30,blur=1 ; TREEB = a second tree is not possible: use OLD=module dir"""
import sys, os, time, random, collections, json, io, contextlib, gc
sys.path[:0]=[os.environ.get("TREE","~/wt/mtg-balance")]
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, bot as BB
    from src.ai.mtg.port import PORT
    from src.ai.core.seeds import bot_rng
    from src.ai.core.uncollected import uncollected
off=uncollected(); off.__enter__()      # a plain gc.disable() is undone by the first copy of a game
from dataclasses import replace
ba,bb,games=sys.argv[1],sys.argv[2],int(sys.argv[3]); s0=int(sys.argv[4])
ids=list(R._decks())
if os.environ.get("LISTS"):        # {"azorius": {"Stock Up": 4, "Soul-Guide Lantern": 0, ...}}: counts in place of the served ones
    from src.decks.deck import DeckEntry
    for who,new in json.load(open(os.environ["LISTS"])).items():
        dk=R._decks()[next(i for i in ids if who in i)]; have={e.card_name:e.quantity for e in dk.mainboard}; have.update(new)
        dk.mainboard[:]=[DeckEntry(card_name=n,quantity=q) for n,q in have.items() if q]; assert sum(have.values())==60,(who,sum(have.values()))
def make(n):
    base,_,sets=n.partition(":")
    if base=="oldhard" or base=="oldreg":
        from oldbot import bot as OB
        return lambda seed,deck: lambda seat: OB.Bot(seat,"hard" if base=="oldhard" else "regular",bot_rng(seed),deck=deck)
    if not sets: return R.BOTS[base]
    kw={k:(float(v) if "." in v else int(v)) for k,v in (s.split("=") for s in sets.split(","))}
    BB.TIERS[n]=replace(BB.TIERS[base],**kw)
    return lambda seed,deck: lambda seat: BB.Bot(seat,n,bot_rng(seed),deck=deck)
pick=lambda x: next(i for i in ids if x in i)
sel=sys.argv[5] if len(sys.argv)>5 else "all"
pairs=[(a,b) for i,a in enumerate(ids) for b in ids[i+1:]]
if sel.startswith("deck:"):
    ds=[pick(x) for x in sel[5:].split(",")]; pairs=[p for p in pairs if p[0] in ds or p[1] in ds]
elif sel!="all": pairs=[tuple(pick(x) for x in p.split("-")) for p in sel.split(",")]
random.Random(5).shuffle(pairs)
for k in range(games):
    a,b=pairs[(s0+k//4)%len(pairs)] if ba!=bb else pairs[(s0+k//2)%len(pairs)]; seed=1000*s0+k//2
    if ba==bb: seed=1000*s0+500+k
    if (k%2 if ba==bb else k//2%2): a,b=b,a         # each deck sits first as often as the other: the first seat wins 58 in 100
    x,y=(ba,bb) if k%2==0 else (bb,ba)
    m=R.build_match(seed,a,b,make(x)(seed,a),make(y)(seed+7,b)); g=m.game
    gc.collect(); getattr(gc,"freeze",int)(); gc.disable(); PORT.start(g); seats=list(m.bots); n=0; t0=time.process_time(); bad=None; slow=0
    try:
        while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<80:
            n+=1
            if n%12==0: gc.collect()
            t=time.process_time(); act=m.bots[d.seat].decide(g,d,PORT); slow=max(slow,time.process_time()-t)
            r=PORT.apply(g,act)
            if not r.ok: bad=f"REFUSED {d} {act.id} {act.label} {r.reason}"; break
    except Exception as e:
        import traceback; traceback.print_exc(); print("CRASH",k,a,b,seed,flush=True); continue
    if bad: print(bad,a,b,seed,flush=True)
    o=PORT.outcome(g); w=None if o is None or o.winner is None else seats.index(o.winner)
    print(json.dumps(dict(k=k,a=a,b=b,seed=seed,A=x,B=y,win=w,by=o and o.cause,turns=g.state.turn_number,cpu=round(time.process_time()-t0,1),slow=round(slow,2),n=n,
        score=.5 if w is None else float((x,y)[w]==ba) if ba!=bb else float(w==0),life=[g.state.players[s].life for s in seats],
        left=[len(g.state.zones["hand_"+s].objects) for s in seats], casts=R.casts(m))),flush=True)
