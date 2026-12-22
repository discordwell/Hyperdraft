import sys, os
sys.path.insert(0, os.getcwd())
from src.engine import draft_core as D
from tests.draft.scene import Scene
from src.ai.draft.words import Words
def look(s, t=""):
    g=s.g; a=g.ask
    print(t, "|", a and (a.seat, a.kind, a.window, a.prompt), "step", g.step, "life", g.life, "stack", [(i.card.name,i.label,i.ctl) for i in g.stack], "| mine", [g.obj[i].card.name for i in g.bf if g.obj[i].ctl==0 and not g.obj[i].card.land], "theirs", [g.obj[i].card.name for i in g.bf if g.obj[i].ctl==1 and not g.obj[i].card.land])
s = Scene(hand=["Burning Sun's Avatar"], theirs=["Mogg Fanatic"], colours="R").cast("Burning Sun's Avatar"); look(s,"avatar")
D.apply(s.g, D.PASS); look(s); D.apply(s.g, ("pick", s.id("Mogg Fanatic"))); look(s)
D.apply(s.g, next(m for m in D.moves(s.g) if m[0]=="act" and m[3]==("p1",))); look(s)
if s.g.ask.kind=="respond": D.apply(s.g, D.PASS); look(s)
s = Scene(mine=["Brago, King Eternal", "Phantasmal Dragon","Thraben Inspector"]).attack("Brago, King Eternal"); s.ask; look(s,"brago")
s.pick("Phantasmal Dragon"); look(s); s.pick("Thraben Inspector", None); look(s); print(s.zone("Phantasmal Dragon"))
s = Scene(mine=["Kari Zev, Skyship Raider", "Goblin Bombardment"], colours="R").attack("Kari Zev, Skyship Raider"); s.ask; look(s,"kari")
for _ in range(3):
    s.pass_(); s.ask; look(s)
s = Scene(hand=["Mulldrifter", "Ephemerate"], colours="WU", lands=5).cast("Mulldrifter", how="evoke"); s.ask; look(s, "evoke")
print([Words(s.g,0).move(m) for m in D.moves(s.g)])
s.cast("Ephemerate","Mulldrifter"); look(s); print(len(s.names("hand")), s.zone("Ephemerate"))
s.end(); look(s); 
while s.g.ask.seat!=0 or s.g.ask.kind=="respond": 
    k=s.g.ask.kind; D.apply(s.g, ("attack",()) if k=="attack" else ("block",()) if k=="block" else D.PASS)
look(s)
