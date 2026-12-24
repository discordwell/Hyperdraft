import sys,copy,random; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
from src.ai.core.fork import fork
from src.table.ids import counted
seed,foe,show=int(sys.argv[1]),sys.argv[2],len(sys.argv)>3
full=L.lesson_of('hearthstone')
import src.table.match as MM
def on(m,n):
    R=m.rules; port=R.port; g=fork(m.game); you=m.you; bots={**m.bots,you:R.bot(you,'Paladin','regular',n)}; me=0 if you=='p1' else 1
    with counted(m.ids):
        while port.outcome(g) is None and (d:=port.decision(g)) is not None:
            if d.seat==you: m.patience.begin()
            a=bots[d.seat].decide(g,d,port); s=g.core.sides
            print('ME ' if d.seat==you else '      THEY',a.label,'life',s[me].life,s[1-me].life,'mana',s[me].mana,s[1-me].mana); port.apply(g,a)
    print(port.outcome(g).winner==you)
L.played_on=lambda m,n,s=0:(on(m,n),0)
p=L.play; L.play=lambda *a,**k:p(*a,**{**k,'say':print})
L.after_lesson('hearthstone',seed,seed,('Paladin',foe))
