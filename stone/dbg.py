import sys; sys.path.insert(0, "~/wt/clean-stone")
from src.ai.yugioh import bot
from src.engine import yugioh_core as Y
from tests.yugioh_scene import Scene
s = Scene(theirs=["Mystic Tomato", "Gravekeeper's Guard"], life=(1400, 7700), hand=["Heavy Storm"], backs=["Ring of Destruction"], plain=False)
print(s.moves()); d=s.d
for m in s.moves():
    if m[1]=="Heavy Storm": print(m, bot.only_its_own(d,0,m), d.card("Heavy Storm").hits and d.card("Heavy Storm").hits(d,0,"Heavy Storm",()), )
a=bot.let_be(d,("play","Heavy Storm",())); print(a.over, a.ask, a.lp, a.grave, [b and b.id for b in a.back[0]])
