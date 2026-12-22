"""Random play through the person's port for seat 0 (random moves), bots' port for seat 1; checks undo-free consistency & labels."""
import sys,random,collections,traceback
sys.path.insert(0,'~/wt/draft'); sys.path.insert(0,'/tmp/draft')
from fuzz import deck
from src.ai.draft import port as P
from src.ai.core.fork import fork, fork_for_seat
errs=collections.Counter(); labels=collections.Counter()
for seed in range(int(sys.argv[1]),int(sys.argv[2])):
    rng=random.Random(seed); g=P.new_game((deck(rng),deck(rng)),seed,(0,)); n=0
    try:
        while P.PORT.outcome(g) is None and n<1500:
            d=P.PORT.decision(g); port=P.HAND if d.seat=='p1' else P.PORT
            d=port.decision(g); ms=[a for a in port.legal(g,d) if not a.disabled_reason]
            assert len({a.id for a in ms})==len(ms) and len({a.label for a in ms})==len(ms), [a.label for a in ms]
            a=rng.choice([m for m in ms if m.kind not in('hold','mulligan')] or ms); labels[a.label if a.kind not in('cast','act','send','guard','land') or rng.random()<.03 else a.kind]+=1
            if port is P.HAND and rng.random()<.2:
                w=fork_for_seat(g,'p1',P.HAND,random.Random(2)); r=P.HAND.apply(w,a)
            r=port.apply(g,a); assert r.ok,(a.id,r.reason); n+=1
    except Exception as e:
        tb=traceback.extract_tb(e.__traceback__)[-1]; k=f"{type(e).__name__}: {str(e)[:150]} @ {tb.filename.split('/')[-1]}:{tb.lineno}"
        if k not in errs: print(seed,n,k)
        errs[k]+=1
print(sum(errs.values()),'errors'); print([l for l,_ in random.Random(1).sample(sorted(labels.items()),min(60,len(labels)))])
