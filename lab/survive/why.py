import sys, random
from src.table import keep
from src.table.game import table_game
from tests.table.test_match import begin, enabled
# trace the path to what cannot be written
class W(keep._Writer):
    path=[]
    def write(self,v):
        self.path.append(f"{type(v).__name__}:{getattr(v,'__qualname__',getattr(v,'__name__',''))}")
        try:
            r=super().write(v); self.path.pop(); return r
        except keep.Unkept as e:
            print('   ',' > '.join(self.path[-14:]), '|', repr(v)[:120]); raise SystemExit
g,seed,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
m=begin(g,seed); rng=random.Random(seed)
for _ in range(n):
    if m.ended is not None: break
    if m.bot_to_move: m.foe_step()
    else: m.act(rng.choice(enabled(m)).id)
r=table_game(g); W(r._shared,r.passing).write(m.game); print('fine')
