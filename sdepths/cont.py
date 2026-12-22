import sys; sys.argv=['x']; sys.path.insert(0,'/tmp/sdepths')
from replay import *
from src.ai.depths.think import *
from src.engine import depths_core as C
g,seat,deck,rest=at('f89eda0cf620483c',lambda g,d,seat,i,log:d.seat==seat and d.kind!='block' and (g.sea.turn+1)//2==6)
from src.table.guest import *
print(R.tell(R.board(g,seat)))
me=0
for sd in range(4):
    s=g.sea.copy(); redeal(s,me,random.Random(sd)); print('--',sd,[ (b.id,b.card.name) for b in s.boats.values() if b.side==1 and not b.known])
    for id_ in ('fire:a9:b8','fire:a7:b10'):
        if C.to_move(s)!=me: s=answered(s)
        m=next((m for m in C.moves(s) if move_id(m)==id_),None); print(id_, m is not None, end=' '); C.do(s,m) if m else None
    said=[]
    while s.winner is None and s.active==me:
        m=quick_move(s); said.append(move_id(m)+('' if C.to_move(s)==me else '(foe)')); C.do(s,m)
    print(said, 'then', round(chance(JUDGE.value(s,me)),2), 'mine after', [(b.card.name,b.depth,b.left) for b in s.boats.values() if b.side==0]); print('   ', round(carry_on(s.copy(),me,1),2))
