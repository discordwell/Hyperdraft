import sys; sys.path.insert(0,'.')
from src.table.games import pokemon as P
from tests.table.pokemon_position import *
import tests.table.pokemon_position as T
def seated(g):
    class Laid(Pokemon):
        def deal(self,setup): return Dealt(g,SEATS,{})
    m=Match("laid",Setup("pokemon",("Miraidon","Dragapult"),1,"regular",1),Laid())
    return m
if len(sys.argv)>1:
    P.Pokemon.buried=lambda self,g: []
    orig=P.Pokemon._ask
    P.Pokemon._ask=staticmethod(lambda g,a,s,c: None if P.Pokemon.only(g) is not None else orig(g,a,s,c))
for mine,kw in ((["Pidgeot ex"],dict(deck=["Iono"]*3)),(["Drakloak"],dict(deck=["Iono"]*3)),(["Drakloak"],dict(deck=["Iono"])),(["Pidgeot ex"],dict(deck=["Iono"]))):
    m=seated(position(mine,["Miraidon ex"],**kw))
    m.bots={}
    play=next(a for a in m.legal("p1") if a.kind=="ability" and not a.disabled_reason)
    m.act(play.id,"p1")
    for _ in range(6):
        l=[a for a in m.legal("p1") if not a.disabled_reason and a.id.startswith("pick")]
        if not l: break
        m.act(l[0].id,"p1")
    ids=m.now.game.cards.keys()
    m_=m;st=m.now.seen["p2"]
    for w,n in zip(st,st[1:]):
        print(n.kind,"|",n.label,"|",n.source,n.targets,"LEAK" if {n.source,*n.targets}&ids-(w.board["cards"].keys()|n.board["cards"].keys()) else "")
    print()
