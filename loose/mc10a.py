import random,collections,time
from src.ai.minecraft import port
from src.engine import minecraft_core as C
from src.cards.minecraft.world import DECKS
why=collections.Counter(); t=0;k=0
for seed in range(30):
    r=random.Random(seed); a,b=r.sample(list(DECKS),2)
    g=port.MinecraftGame(C.new_world((DECKS[a],DECKS[b]),seed))
    for _ in range(400):
        d=port.PORT.decision(g)
        if d is None: break
        t0=time.perf_counter(); L=port.PORT.legal(g,d); t+=time.perf_counter()-t0;k+=1
        for x in L:
            if x.disabled_reason and x.kind in("hit","strike"): why[x.disabled_reason]+=1
        ids=[x.id for x in L]; assert len(ids)==len(set(ids)),[i for i in ids if ids.count(i)>1]
        ok=[x for x in L if not x.disabled_reason]
        port.PORT.apply(g,r.choice([x for x in ok if x.kind!='end_turn'] if len(ok)>1 and r.random()<.9 else ok))
print(k,t/k*1000,'ms')
for a,b in why.most_common(60): print(b,a)
