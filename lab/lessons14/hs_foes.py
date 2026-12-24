"""Paladin against each other class from the door, Regular on both sides: won, and how often the person's side is swept (two or more of their minions gone in one of their turns, none left) by the end of round 4."""
import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from src.table.match import Match
from src.table.game import Setup, table_game
from src.ai.core.fork import fork
from src.table.ids import counted
R=table_game('hearthstone')
def one(foe,n,me='Paladin'):
    at=n%2; m=Match('x',Setup('hearthstone',(me,foe) if at==0 else (foe,me),at,'regular',1000+n)); g=fork(m.game); you=m.you
    bots={**m.bots,you:R.bot(you,me,'regular',n)}; swept=False; i=at; had=None; trn=None
    with counted(m.ids):
        while R.port.outcome(g) is None and (d:=R.port.decision(g)) is not None:
            c=g.core
            if c.active!=at and trn!=c.turn: trn=c.turn; had=len(c.sides[at].board)
            R.port.apply(g,bots[d.seat].decide(g,d,R.port)); c=g.core
            if (c.turn+1)//2<=4 and c.active!=at and trn==c.turn and had and had>=2 and len(c.sides[at].board)==0: swept=True
    o=R.port.outcome(g); return o is not None and o.winner==you, swept,(g.core.turn+1)//2
for foe in sys.argv[2:]:
    r=[one(foe,n) for n in range(int(sys.argv[1]))]
    print(f"{foe:8} won {sum(a for a,_,_ in r)} of {len(r)}, swept by round 4 {sum(b for _,b,_ in r)}, middle round {sorted(t for *_,t in r)[len(r)//2]}",flush=True)
