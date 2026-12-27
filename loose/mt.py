import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
from src.table.game import table_game
import src.ai.mtg.bot as B
old=B.MtgBot._choose if hasattr(B,'MtgBot') else None
n=int(sys.argv[1])
rules=table_game('mtg'); port=rules.port
od=type(port).decision
last=[]
def dec(self,g):
    d=od(self,g); last.append((d.kind if d and hasattr(d,'kind') else d, g.state.pending_choice is not None)); return d
type(port).decision=dec
try: print(L.from_the_door('mtg',n))
except Exception as e:
    print(repr(e)); print(last[-6:]); import traceback; traceback.print_exc(limit=-6)
