import base,sys,json
from base import *
from src.ai.clankers import win as W, exact as X
k,t=int(sys.argv[1]),int(sys.argv[2])
u=next(u for l in open('gen1.jsonl') if json.loads(l)['k']==k for u in json.loads(l)['turns'] if u['turn']==t)
r=next(r for l in open('a_n11.jsonl') for r in [json.loads(l)] if (r['k'],r['turn'])==(k,t)); o=next(o for o in r['out'] if o['dead'])
s=up(u['start']); me=u['seat']; foe=1-me
for m in o['mv']:
    while C.to_move(s)[0]!=me: C.do(s,C.moves(s)[-1])
    if parse(m) not in C.moves(s): print('stop at',m); break
    C.do(s,parse(m))
w=X.sight(s,me); print(show(w)); print('dead by',o['dead'])
e=X.Exact(foe,60000); print('exact',e.solve(w),e.opened)
w=W.in_sight(s,me)
for n in (3000,10000,40000):
    S=W.Search(foe,w.turn,n,lambda:False); print(n,'far',S.far(w),'through',W.through(w,foe),'after',W.after(w,foe)); print(S.line(w),n-S.nodes)
