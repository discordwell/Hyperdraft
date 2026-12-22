import sys, random, re, collections
sys.path.insert(0,'.')
from src.table.games.pokemon import GAME, SEATS
from src.cards.pokemon.printed.decks import DECKS
from src.engine import pokemon_core as C
import src.ai.pokemon.port as port
known=set(re.findall(r"^  (?:'([^']+)'|(\w+)): \{ lasts", open('frontend/src/table/games/pokemon/strikes.ts').read(), re.M)); known={a or b for a,b in known}
rng=random.Random(5)
names=collections.Counter(); bad=collections.Counter(); n=0
decks=sorted(DECKS)
from src.cards.pokemon.printed import cards as K
from src.ai.pokemon import registry
from src.ai.pokemon.port import PORT
import time
end=time.time()+50
while time.time()<end:
    d=rng.choice(decks), rng.choice(decks)
    g=registry.build_match(rng.getrandbits(30), *d, lambda s: None, lambda s: None).game
    while (dd:=PORT.decision(g)) is not None and time.time()<end:
        mv=PORT.legal(g,dd)
        order={"evolve":0,"bench":0,"energy":1,"ability":2,"pick":2,"part":2,"play":3,"attack":4}
        act=min(mv,key=lambda m:(order.get(m.kind,8)+rng.random()*3))
        before=g.copied()
        after=g
        PORT.apply(after, act)
        for seat in SEATS:
            bs=GAME.beats(before,after,act,seat)
            for i,b in enumerate(bs):
                if b["kind"]=="strike": names[b["name"]]+=1; assert b["by"]
                if b["kind"] in("damage","counters") and not any(x["kind"]=="strike" for x in bs[:i]) and "by" not in b: bad[(b["kind"],act.label)]+=1
                if b["kind"]=="damage" and not any(x["kind"]=="strike" for x in bs[:i]): bad[("nostrike",act.label)]+=1
        n+=1
print(n, names.most_common()); print("unknown", {k:v for k,v in names.items() if k not in known}); print("never", known-set(names)); print("bad", bad.most_common(20))
