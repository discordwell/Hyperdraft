"""field.py OUT EACH SEED0 PAIRS [PROCS]   Hard with itself at the table's clock; one line of JSON a match, appended to OUT.
TREE = the tree. LISTS = json {deck: {card: copies}} in place of the served ones. PAIRS = all | deck:a,b | a-b,c-d.
Round after round over the pairings, the deck that sits first changed every round, so it may be stopped at any time.
NEW = json {card: hand worth}: the bot of the first deck of a mirror (mirror:a,b) in even rounds, of the second in odd ones, uses it."""
import sys, os, time, json, io, contextlib, gc, math, multiprocessing as mp, traceback
sys.path[:0]=[os.environ["TREE"]]
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, worth as W, combat as C
    from src.ai.mtg.port import PORT
    from src.ai.core.uncollected import uncollected
    from src.table.patience import SECONDS
from dataclasses import replace
OUT,EACH,S0,SEL=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; PROCS=int(sys.argv[5]) if len(sys.argv)>5 else 4
ids=list(R._decks()); pick=lambda x: next(i for i in ids if x in i)
if os.environ.get("LISTS"):
    from src.decks.deck import DeckEntry
    from src.cards import ALL_CARDS
    for who,new in json.load(open(os.environ["LISTS"])).items():
        dk=R._decks()[pick(who)]; have={e.card_name:e.quantity for e in dk.mainboard}; have.update(new); assert all(n in ALL_CARDS for n in have)
        assert sum(have.values())==60,(who,sum(have.values()))
        dk.mainboard[:]=[DeckEntry(card_name=n,quantity=q) for n,q in have.items() if q]
if os.environ.get("TIER"):        # {"nodes": 24, ...}: a thinner Hard, for screening
    from src.ai.mtg import bot as BB
    BB.TIERS["hard"]=replace(BB.TIERS["hard"],**{k:tuple(v) if isinstance(v,list) else v for k,v in json.loads(os.environ["TIER"]).items()})
SWAPS=json.load(open(os.environ["SWAPS"])) if os.environ.get("SWAPS") else None    # {deck: {swap: {card: +-n}}}: each made or not by the match's seed
def swapped(deck,seed):
    """the match's own list of this deck, and which swaps are in it"""
    import random
    from src.decks.deck import DeckEntry
    who=next((w for w in SWAPS if w in deck),None)
    if who is None: return []
    dk=R._decks()[deck]; base=BASE.setdefault(deck,{e.card_name:e.quantity for e in dk.mainboard}); have=dict(base); on=[]
    rng=random.Random(f"{seed}{deck}")
    for name,d in SWAPS[who].items():
        if rng.random()<.5:
            on.append(name)
            for c,n in d.items(): have[c]=have.get(c,0)+n
    assert sum(have.values())==60 and all(0<=v<=(4 if c not in ("Island","Mountain","Plains","Swamp","Forest") else 60) for c,v in have.items()),(deck,on,have)
    dk.mainboard[:]=[DeckEntry(card_name=n,quantity=q) for n,q in have.items() if q]
    return on
BASE={}
pairs=[(a,b) for i,a in enumerate(ids) for b in ids[i+1:]]
if SEL.startswith("deck:"): ds=[pick(x) for x in SEL[5:].split(",")]; pairs=[p for p in pairs if p[0] in ds or p[1] in ds]
elif SEL.startswith("cross:"): x,y=[[pick(z) for z in t.split(",")] for t in SEL[6:].split("/")]; pairs=[(p,q) for p in x for q in y]
elif SEL.startswith("mirror:"): pairs=[(pick(x),pick(x)) for x in SEL[7:].split(",")]
elif SEL!="all": pairs=[tuple(pick(x) for x in p.split("-")) for p in SEL.split(",")]
LEVEL=os.environ.get('LEVEL') or 'hard'
NEW=json.loads(os.environ["NEW"]) if os.environ.get("NEW") else None
OLDN=dict(W.NOTES); NEWN={**OLDN, **{k:replace(OLDN[k],hand=v) for k,v in (NEW or {}).items()}}
class Clock:
    """src/table/patience.Patience on this process's own time: the machine is shared."""
    def __init__(s): s.begin()
    def begin(s): s.since=time.process_time()
    def __call__(s): return SECONDS[LEVEL]*math.expm1(min((time.process_time()-s.since)/SECONDS[LEVEL],99))
def one(job):
    k,(a,b),seed=job
    if a!=b and k%2: a,b=b,a
    off=uncollected(); off.__enter__()
    try:
        on=[swapped(x,seed) for x in ((a,b) if SWAPS else ())]
        m=R.build_match(seed,a,b,R.BOTS[LEVEL](seed,a),R.BOTS[LEVEL](seed+7,b)); g=m.game; clocks={}
        for s,bot in m.bots.items(): bot.clock=clocks[s]=Clock()
        gc.collect(); gc.freeze(); PORT.start(g); seats=list(m.bots); n=0; t0=time.process_time(); slow=0; last=None; bad=None; acts={}
        while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<80:
            n+=1
            if n%12==0: gc.collect()
            if d.seat!=last: clocks[d.seat].begin(); last=d.seat
            if NEW: W.NOTES.clear(); W.NOTES.update(NEWN if seats.index(d.seat)==k%2 else OLDN)
            t=time.process_time(); act=m.bots[d.seat].decide(g,d,PORT); slow=max(slow,time.process_time()-t)
            if 'Coil and Catch' in act.label or 'Three Steps Ahead' in act.label: x=f"{seats.index(d.seat)} {act.label.split(' → ')[0]}"; acts[x]=acts.get(x,0)+1
            r=PORT.apply(g,act)
            if not r.ok: bad=f"REFUSED {d} {act.id} {act.label} {r.reason}"; break
        o=PORT.outcome(g); w=None if o is None or o.winner is None else seats.index(o.winner); st=g.state; seen=[]
        for s,deck in zip(seats,(a,b)):
            lib=[st.objects[i].name for i in st.zones["library_"+s].objects]; c={}
            for x in R.deck_list(deck): c[x]=c.get(x,0)+1
            for x in lib: c[x]=c.get(x,0)-1
            seen.append({x:v for x,v in c.items() if v>0})
        return dict(k=k,a=a,b=b,seed=seed,A=LEVEL,B=LEVEL,new=(k%2 if NEW else None),win=w,by=o and o.cause,turns=st.turn_number,cpu=round(time.process_time()-t0,1),slow=round(slow,2),n=n,bad=bad,acts=acts,on=on,
            life=[st.players[s].life for s in seats],hand=[[st.objects[i].name for i in st.zones["hand_"+s].objects] for s in seats],play=R.in_play(m),seen=seen,casts=R.casts(m))
    except Exception: return dict(crash=traceback.format_exc()[-1500:],a=a,b=b,seed=seed)
if __name__=="__main__":
    jobs=[(k,p,S0+k*100+i) for k in range(EACH) for i,p in enumerate(pairs)]
    os.makedirs(os.path.dirname(OUT),exist_ok=True); print(C.__file__,len(jobs),"matches",flush=True)
    with mp.get_context("fork").Pool(PROCS,maxtasksperchild=6) as pool, open(OUT,"a") as f:
        for r in pool.imap_unordered(one,jobs,chunksize=1): f.write(json.dumps(r)+"\n"); f.flush()
    print("done",flush=True)
