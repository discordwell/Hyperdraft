import sys, random, collections, itertools, time
sys.path.insert(0,'~/wt/mtg')
from src.ai.mtg import registry as R
from src.ai.mtg.port import PORT
from src.decks.served import ALL_DECKS
ids=list(ALL_DECKS); seen={}
acts=collections.Counter()
t=time.time()
for seed in range(int(sys.argv[1])):
    a,b=ids[seed%8],ids[(seed*3+1)%8]
    g=R.deal(seed,a,b); PORT.start(g); rng=random.Random(seed)
    for n in range(500):
        d=PORT.decision(g)
        if d is None: break
        L=PORT.legal(g,d)
        if d.kind in("choice","target") and g.state.pending_choice is not None:
            c=g.state.pending_choice
            src=g.state.objects.get(c.source_id)
            key=(c.choice_type, src and src.name, c.prompt[:90], c.min_choices, c.max_choices)
            if key not in seen: seen[key]=[str(o)[:70] for o in c.options[:3]]
        elif d.kind in("main","respond"):
            for x in L:
                if x.kind not in("pass",): acts[(x.kind, x.id.split("|ab:")[1].split("|")[0] if "|ab:" in x.id else "", g.state.objects[x.source].name)]+=1
        nl=[x for x in L if x.id!="pass"]
        x=rng.choice(nl if nl and rng.random()<.75 else L)
        r=PORT.apply(g,x)
        if not r.ok: PORT.apply(g,next(y for y in L if y.id=="pass")) if d.kind in("main","respond") else None
    print(seed,a[:12],b[:12],n,g.state.turn_number,round(time.time()-t,1),flush=True)
for k,v in sorted(seen.items(),key=str): print(k,v)
print(sorted(acts))
