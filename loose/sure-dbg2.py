import sys; sys.path[:0]=["~/wt/mtg","~/lab/sure-draft"]
from dl import *
from src.ai.draft import sure
from tests.draft.scene import Scene
s=Scene(colours="UR",lands=7,life=1,their_life=23,theirs=("Conclave Mentor+6","Verdurous Gearhulk+4"),mine=("Glorybringer","Goblin","Kiln Fiend","Pia and Kiran Nalaar","Pteramander","Thopter","Thopter"))
for i in s.g.bf: s.g.obj[i].tapped=s.g.obj[i].ctl==1
print(told(s.g,0)); g=s.g; p=P.Player(0,"hard",random.Random(3))
while g.over is None and g.active==0:
    if g.ask.seat==0:
        if g.ask.kind=="attack":
            m=B.Mind(g,0,B.LEVELS["hard"],random.Random(3))
            for t in ((),(s.id("Glorybringer"),)):
                e=m.roll(m.after(m.root,("attack",t)),False); print(t,told(e,0)); print("dies",sure.dies(e,0,400,lambda:False),sure.dies(e,0,4000,lambda:False),dead(e,0,20000))
        mv=p.move(g); print(g.ask.kind,say(g,mv))
    else: mv=PASS if g.ask.kind!="block" else ("block",C.defence(g))
    D.apply(g,mv)
