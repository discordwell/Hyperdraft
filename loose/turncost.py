import sys, random, time, os
sys.path.insert(0, os.getcwd())
from dataclasses import replace
from src.ai.pokemon import registry, bot as B
from src.ai.pokemon.port import SEATS, words
from src.engine import pokemon_core as C
new = B.EFFORTS["hard"]
V = {"old": replace(new, plans=0, last=0), "new": new, "last3": replace(new, last=3), "last0": replace(new, last=0)}
names=list(registry.decks.DECKS)
for k,want in ((0,(4,5)),(3,(7,8))):
    a, b = names[k % 6], names[(k * 5 + 1 + k // 6) % 6]
    g = registry.build_match(100 + k, a, b, lambda s: None, lambda s: None).game
    i = 0; bots = {(v, me): B.Bot(SEATS[me], "hard", random.Random(k), effort=e) for v, e in V.items() for me in (0, 1)}
    while not g.over and g.turn <= max(want):
        me = C.mover(g); i += 1; got = {}
        if len(C.moves(g)) == 1: C.make(g, C.moves(g)[0]); continue
        T={}
        for v, e in V.items():
            if v not in ("old","new") and g.turn not in want: continue
            bot = bots[v, me]; bot.rng = random.Random(i); t=time.process_time(); got[v]=bot.move(g); T[v]=round((time.process_time()-t)*1000)
        if g.turn in want and max(T.values())>60:
            print(k,g.turn,me,[len(s.prizes) for s in g.seats],T,words(g,me,got["new"])[:60],'|',[(words(g,me,t.move)[:26],len(t.won)) for t in bots["new",me].tried if t.won][:9],flush=True)
        C.make(g, got["new"])
