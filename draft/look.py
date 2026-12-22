import sys; sys.path.insert(0,'~/wt/draft')
from tests.draft.scene import Scene
from src.engine import draft_core as D
def show(s):
    g=s.g; a=g.ask
    print('life',g.life,'step',g.step,'stack',[(i.kind,i.src) for i in g.stack] if g.stack else [], 'ask',a and (a.seat,a.kind,a.window,a.prompt,a.options))
    print('  moves',[ (m[0],)+tuple(g.obj[x].card.name if isinstance(x,str) and x in g.obj else x for x in m[1:]) for m in D.moves(g)][:9] if a else '')
    print('  bf',[g.obj[i].card.name for i in g.bf if not g.obj[i].card.land],'hand',[g.obj[i].card.name for i in g.hand[0]])
s = Scene(hand=["Ninja of the Deep Hours"], mine=["Faerie Seer"], theirs=["Penumbra Spider"], library=["Island"])
s.attack("Faerie Seer").block(); show(s); s.use("Ninja of the Deep Hours", "Faerie Seer"); show(s)
s = Scene(hand=["Bloodbraid Elf"], library=["Island", "Grave Titan", "Hordeling Outburst"], colours="RG").cast("Bloodbraid Elf"); show(s)
print()
s = Scene(hand=["Man-o'-War", "Faerie Seer"], mine=["Cloudfin Raptor"], theirs=["Mogg Fanatic"])
s.cast("Man-o'-War"); show(s)
print()
s = Scene(hand=["Ephemerate"], mine=["Phyrexian Rager"], colours="W").cast("Ephemerate", "Phyrexian Rager")
s.end(); show(s)
while s.ask.kind!="choice": s.pass_(); show(s)
s.pick("Phyrexian Rager"); show(s)
