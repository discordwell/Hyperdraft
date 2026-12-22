import sys, random, json, collections, time
from src.table import keep
from src.table.game import table_game
from tests.table.test_match import begin, enabled
m=begin('mtg',int(sys.argv[1])); rng=random.Random(int(sys.argv[1]))
for _ in range(int(sys.argv[2])):
    if m.ended is not None: break
    if m.bot_to_move: m.foe_step()
    else: m.act(rng.choice(enabled(m)).id)
r=table_game('mtg')
own=collections.Counter(); num=collections.Counter()
class W(keep._Writer):
    def thing(self,v):
        w=super().thing(v); return w
w=W(r._shared,r.passing); body=w.write(m.game)
def size(x): return len(json.dumps(x,separators=(',',':')))
def walk(x):
    if type(x) is not list or not x: return size(x)
    inner=sum(walk(y) for y in x)
    s=2+len(x)
    name=x[0] if x[0]!='o' and x[0]!='b' else w.kinds[x[1]][1]
    # exclusive: atoms directly
    return s+inner
def excl(x):
    if type(x) is not list or not x: return
    name=str(x[0]) if not(x[0] in('o','b') and len(x)>1 and type(x[1]) is int and x[1]<len(w.kinds)) else w.kinds[x[1]][1]
    own[name]+=sum(size(y) for y in x if type(y) is not list or not y)+1+len(x); num[name]+=1
    for y in x: excl(y)
excl(body)
print('total',size(body),'kinds',size(w.kinds),'log',len(m.game.state.event_log),'turn',m.game.state.turn_number)
for k,v in own.most_common(25): print(f"{k:22} {v:8} {num[k]:6}")

import cProfile,pstats
for _ in range(3):
    t=time.perf_counter(); r.position(m.game); print('ms',1000*(time.perf_counter()-t))
p=cProfile.Profile(); p.enable()
for _ in range(20): r.position(m.game)
p.disable(); pstats.Stats(p).sort_stats('tottime').print_stats(14)
