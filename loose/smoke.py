"""Random and regular walks through the person's port: unique labels, no ids or face-down names leaked, board is JSON."""
import sys,random,json,re,collections,time
sys.path.insert(0,'~/wt/hearthstone')
from src.table.game import Setup, table_game
from src.table.match import Match
from src.cards.hearth.decks import CLASSES
bad=collections.Counter(); t=time.time(); kinds=collections.Counter()
for seed in range(int(sys.argv[1])):
    r=random.Random(seed); a,b=r.choice(CLASSES),r.choice(CLASSES)
    m=Match('0'*16,Setup('hearthstone',(a,b),seed%2,'regular',seed))
    for _ in range(250):
        while m.foe_step(): pass
        if m.ended is not None: break
        L=[x for x in m.legal() if not x.disabled_reason]
        c=collections.Counter(x.label for x in L)
        for k,n in c.items():
            if n>1: bad['label '+k]+=1
        for x in L:
            kinds[(x.kind,x.placement,bool(x.source),len(x.targets),len(x.modes))]+=1
            if re.search(r'\d{3,}|None|_',x.label): bad['odd '+x.label]+=1
        mv=r.choice(L); why=m.act(mv.id)
        assert why is None,(mv,why)
    json.dumps([s.board for s in m.steps])
print(bad.most_common(20)); print(kinds); print(f'{time.time()-t:.1f}s')
