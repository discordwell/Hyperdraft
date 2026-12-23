"""lab.py OUT EACH SEED0 PAIRS [PROCS]   one line of JSON a match, appended to OUT (.jsonl); with LOG=dir also a text of every match.
TREE = the tree. PAIRS = all | deck:a,b | cross:a,b/c,d | mirror:a,b | a-b,c-d.
BOTS = "x/y": x plays the first deck of each pair, y the second. A bot is  [package:]level[,field=value...]  (package old = /tmp/mtgc/pk/old ...;
slow=8: eight times the table's seconds).  FLIP=1: every deal twice, x and y changed over (for mirrors and all-pairings duels).
The deck that sits first changes every round."""
import sys, os, time, random, json, io, contextlib, gc, math, multiprocessing as mp, traceback, importlib
sys.path[:0]=[os.environ["TREE"],"/tmp/mtgc/pk"]
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, port as P
    from src.ai.mtg.port import PORT
    from src.ai.core.uncollected import uncollected
    from src.ai.core.seeds import bot_rng
    from src.table.patience import SECONDS
    from src.engine.queries import is_creature,get_power,get_toughness
from dataclasses import replace
OUT,EACH,S0,SEL=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; PROCS=int(sys.argv[5]) if len(sys.argv)>5 else 4
ids=list(R._decks()); LOG=os.environ.get("LOG"); FLIP=os.environ.get("FLIP")
KEY={"red":"mono_red","azorius":"azorius","landfall":"landfall","green":"landfall","golgari":"golgari","dimir":"7th_ub","izzet":"izzet","jeskai":"jeskai","simic":"simic"}
pick=lambda x: next(i for i in ids if KEY[x] in i)
pairs=[(a,b) for i,a in enumerate(ids) for b in ids[i+1:]]
if SEL.startswith("deck:"): ds=[pick(x) for x in SEL[5:].split(",")]; pairs=[p for p in pairs if p[0] in ds or p[1] in ds]
elif SEL.startswith("cross:"): x,y=[[pick(z) for z in t.split(",")] for t in SEL[6:].split("/")]; pairs=[(p,q) for q in y for p in x]
elif SEL.startswith("mirror:"): pairs=[(pick(x),pick(x)) for x in SEL[7:].split(",")]
elif SEL!="all": pairs=[tuple(pick(x) for x in p.split("-")) for p in SEL.split(",")]
def maker(spec):
    base,*sets=spec.split(","); pkg,_,level=base.rpartition(":")
    mod=importlib.import_module((pkg or "src.ai.mtg")+".bot"); kw={}; slow=1.0; glob={}; knobs={}; wm=importlib.import_module((pkg or "src.ai.mtg")+".worth")
    for s in sets:
        k,v=s.split("="); v=json.loads(v)
        if k=="slow": slow=v
        elif k.startswith("K."): knobs[k[2:]]=v
        elif k.isupper(): glob[k]=v
        else: kw[k]=tuple(v) if isinstance(v,list) else v
    name=spec if kw or slow!=1 else level
    if name!=level: mod.TIERS[name]=replace(mod.TIERS[level],**kw,seconds=mod.TIERS[level].seconds*slow)
    def make(seat,seed,deck,deal=0,which=0):
        bot=mod.Bot(seat,name,bot_rng(seed),deck=deck)
        for k,v in glob.items(): setattr(bot,k,v)
        bot.clock=Clock(SECONDS[level]*slow); bot.wm=wm; bot.knobs=dict(knobs)
        if FACTORS:
            r=random.Random(f"deal{deal}"); bot.knobs.update({k:v for k,v in FACTORS.items() if (r.random()<.5)==(which==0)})      # the other bot has the switches this one has not
        return bot
    return make
FACTORS=json.loads(os.environ.get("FACTORS") or "{}")
class Clock:
    def __init__(s,sec): s.sec=sec; s.begin()
    def begin(s): s.since=time.process_time()
    def __call__(s): return s.sec*math.expm1(min((time.process_time()-s.since)/s.sec,99))
SPECS=(os.environ.get("BOTS") or "hard/hard").split("/"); MAKE=[maker(x) for x in SPECS]
def sh(n):
    w=n.replace(",","").split(); return w[0] if len(w[0])>5 else " ".join(w[:2])
def brief(st,pid,me):
    bf=[st.objects[o] for o in st.zones["battlefield"].objects if st.objects[o].controller==pid]
    L=[o for o in bf if any(t.name=="LAND" for t in o.characteristics.types) and not is_creature(o,st)]
    C=[f"{sh(o.name)} {get_power(o,st)}/{get_toughness(o,st)}{'t' if o.state.tapped else ''}" for o in bf if is_creature(o,st)]
    X=[sh(o.name) for o in bf if o not in L and not is_creature(o,st)]
    h=[st.objects[o].name for o in st.zones['hand_'+pid].objects]
    return f"{st.players[pid].life} life {len(L)}L({sum(not o.state.tapped for o in L)}up) [{', '.join(C)}]{' {'+', '.join(X)+'}' if X else ''} hand {len(h)}: {', '.join(map(sh,sorted(h)))}"
def look(g,seats):
    """what stands at the start of a turn, raw and as our bot values it from each seat"""
    from src.ai.mtg import worth as W
    st=g.state; out=dict(t=st.turn_number,act=seats.index(g.turn_manager.active_player),life=[st.players[s].life for s in seats],lib=[len(st.zones["library_"+s].objects) for s in seats],hand=[[st.objects[i].name for i in st.zones["hand_"+s].objects] for s in seats],bf=[[],[]],v=[])
    for o in map(st.objects.get,st.zones["battlefield"].objects): out["bf"][seats.index(o.controller)].append([o.name,get_power(o,st),get_toughness(o,st)] if is_creature(o,st) else [o.name])
    for s in seats:
        eye=W.Eye.of(g,s); foe=P._other(g,s); f,_=W.fight(g); f=f if g.turn_manager.active_player==s else -f; sd=W._standing(g,s)
        out["v"].append([round(x,2) for x in (W.value(g,eye),f,sd[s],sd[foe],W._held(g,eye,sd["lands"][s],sd["bodies"][s],sd["makers"]),W.life_value(st.players[s].life),W.life_value(st.players[foe].life))])
    return out
def one(job):
    k,(a,b),seed,flip=job; swap=k%2
    order=[(a,MAKE[flip],SPECS[flip],0),(b,MAKE[1-flip],SPECS[1-flip],1)]
    if swap: order.reverse()
    off=uncollected(); off.__enter__(); lines=[]
    try:
        dummy=R.BOTS["hard"]; m=R.build_match(seed,order[0][0],order[1][0],dummy(seed,order[0][0]),dummy(seed+7,order[1][0])); g=m.game; seats=list(m.bots); bots={}
        for i,s in enumerate(seats): bots[s]=order[i][1](s,seed+7*i,order[i][0],seed,order[i][3]^flip)
        st=g.state; nm={seats[0]:"A",seats[1]:"B"}
        gc.collect(); gc.freeze(); PORT.start(g); n=0; t0=time.process_time(); slow=0; last=None; bad=None; turn=None; used=[0.,0.]; seen=None; pos=[]
        while (d:=PORT.decision(g)) is not None and n<4000 and st.turn_number<80:
            n+=1
            if n%12==0: gc.collect()
            if d.seat!=last: bots[d.seat].clock.begin(); last=d.seat
            if LOG and st.turn_number!=turn:
                turn=st.turn_number; act=g.turn_manager.active_player
                lines.append(f"-- T{turn} {nm.get(act)}'s turn"); lines+=[f"   {nm[s]} {brief(st,s,None)}" for s in seats]
            if st.turn_number!=seen and d.kind=="main":
                seen=st.turn_number; 
                if hasattr(bots[d.seat].wm,"K"): bots[d.seat].wm.K.clear()
                pos.append(look(g,seats))
            if hasattr(bots[d.seat].wm,"K"): bots[d.seat].wm.K.clear(); bots[d.seat].wm.K.update(bots[d.seat].knobs)
            t=time.process_time(); x=bots[d.seat].decide(g,d,PORT); dt=time.process_time()-t; used[seats.index(d.seat)]+=dt; slow=max(slow,dt)
            if LOG:
                lab=next((q.label for q in PORT.legal(g,d) if q.id==x.id),x.label+" ["+x.id[:60]+"]"); ch=st.pending_choice
                top="" if g.stack.is_empty() else " <"+sh(st.objects[P._source_of(g.stack.top())].name)+">"
                if not (x.id=="pass" and (d.kind=="respond" or d.kind=="main")) :
                    lines.append(f"  {nm[d.seat]} {g.turn_manager.step.name[:7].lower()} {d.kind if d.kind!='main' else ''}{top}{' '+ch.choice_type if ch and d.kind in('choice','target') else ''}: {lab[:130]}")
            r=PORT.apply(g,x)
            if not r.ok: bad=f"REFUSED {d} {x.id} {x.label} {r.reason}"; break
        o=PORT.outcome(g); w=None if o is None or o.winner is None else seats.index(o.winner)
        if LOG:
            os.makedirs(LOG,exist_ok=True); lines+=[f"   {nm[s]} {brief(st,s,None)}" for s in seats]
            head=f"{seed} A={order[0][0][:14]}({order[0][2]}) B={order[1][0][:14]}({order[1][2]}) winner={w is not None and nm[seats[w]]} by {o and o.cause} T{st.turn_number}"
            open(f"{LOG}/{seed}.txt","w").write(head+"\n"+"\n".join(lines)+"\n"+head+"\n")
        return dict(k=k,a=order[0][0],b=order[1][0],A=order[0][2],B=order[1][2],flip=flip,seed=seed,win=w,by=o and o.cause,turns=st.turn_number,cpu=round(time.process_time()-t0,1),used=[round(u,1) for u in used],
            slow=round(slow,2),n=n,bad=bad,life=[st.players[s].life for s in seats],hand=[[st.objects[i].name for i in st.zones["hand_"+s].objects] for s in seats],casts=R.casts(m),pos=pos,knobs=[bots[s].knobs for s in seats])
    except Exception: return dict(crash=traceback.format_exc()[-1500:],a=a,b=b,seed=seed)
if __name__=="__main__":
    jobs=[(k,p,S0+k*100+i,f) for k in range(EACH) for i,p in enumerate(pairs) for f in ((0,1) if FLIP else (0,))]
    os.makedirs(os.path.dirname(OUT),exist_ok=True); import src.ai.mtg.combat as C; print(C.__file__,len(jobs),"matches",SPECS,flush=True)
    with mp.get_context("fork").Pool(PROCS,maxtasksperchild=6) as pool, open(OUT,"a") as f:
        for r in pool.imap_unordered(one,jobs,chunksize=1): f.write(json.dumps(r)+"\n"); f.flush()
    print("done",flush=True)
