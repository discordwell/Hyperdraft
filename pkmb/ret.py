import sys,random; sys.path.insert(0,'.')
from pathlib import Path
from src.ai.pokemon.bot import Bot
from src.ai.pokemon.value import Value
from src.ai.pokemon.policy import Policy, kept
from src.engine import pokemon_core as C
from tests.cards.pokemon.test_printed_cards import position
for pol,val in ((None,None),("m2",None),(None,"va4"),(None,"vc2" if Path("/tmp/pkmb/in/vc2.bin").exists() else "vb2"),("m2","va4"),("rm2",None),("rg1",None)):
    g = position([("Charmander", "R"), "Pidgeot ex"], ["Dreepy", "Dreepy"], deck=("Pidgey",) * 10)
    P=lambda n: Path(f"/tmp/pkmb/in/{n}.bin")
    for lv in ("regular","hard"):
        n=0
        for s in range(10):
            g = position([("Charmander", "R"), "Pidgeot ex"], ["Dreepy", "Dreepy"], deck=("Pidgey",) * 10)
            b=Bot("p1",lv,random.Random(s),policy=Policy(kept(P(pol))) if pol else None,value=Value(P(val)) if val else None); made=[]; t=g.turn
            while not g.over and g.turn==t and C.mover(g)==0: made.append(b.move(g)); C.make(g,made[-1])
            n+=any(m[0]=="retreat" for m in made)
        print(pol,val,lv,"retreats",n,"of 10", end=" | ")
    print()
g = position([("Charmander", "R"), "Pidgeot ex"], ["Dreepy", "Dreepy"], deck=("Pidgey",) * 10)
b=Bot("p1","regular",random.Random(1)); b.move(g); print([(t.move,vars(t) if hasattr(t,'__dict__') else t) for t in b.tried])
