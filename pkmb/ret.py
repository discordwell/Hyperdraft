import sys,random; sys.path.insert(0,'.')
from pathlib import Path
from src.ai.pokemon.bot import Bot
from src.ai.pokemon.value import Value
from src.ai.pokemon.policy import Policy, kept
from src.engine import pokemon_core as C
from tests.cards.pokemon.test_printed_cards import position
for pol,val in (("f2","vf2"),("rm1","vf2"),("rr1","vf2"),("rr2","vf2"),("rr2","vbig"),("rr1","vbig")):
    g = position([("Charmander", "R"), "Pidgeot ex"], ["Dreepy", "Dreepy"], deck=("Fire Energy", "Pidgey") * 5)
    P=lambda n: Path(f"/tmp/pkmb/in/{n}.bin")
    for lv in ("regular","hard"):
        n=0
        for s in range(10):
            g = position([("Charmander", "R"), "Pidgeot ex"], ["Dreepy", "Dreepy"], deck=("Fire Energy", "Pidgey") * 5)
            b=Bot("p1",lv,random.Random(s),policy=Policy(kept(P(pol))) if pol else None,value=Value(P(val)) if val else None); made=[]; t=g.turn
            while not g.over and g.turn==t and C.mover(g)==0: made.append(b.move(g)); C.make(g,made[-1])
            n+=any(m[0]=="retreat" for m in made)
        print(pol,val,lv,"retreats",n,"of 10", end=" | ")
    print()
g = position([("Charmander", "R"), "Pidgeot ex"], ["Dreepy", "Dreepy"], deck=("Fire Energy", "Pidgey") * 5)
for v in ("vf2","vbig"):
    b=Bot("p1","regular",random.Random(1),policy=Policy(kept(P("rr2"))),value=Value(P(v)))
    print(v,[(t.move,round(t.worth,3) if hasattr(t,"worth") else t) for t in b.weighed(g)])
    V=Value(P(v)); h=g.copied(); print("value now",V.worth(h,0) if hasattr(V,"worth") else dir(V))
