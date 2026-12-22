import base,sys,json
from base import *
from src.ai.clankers import win as W
k,t,then=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]=='then'; sent=sys.argv[4].split(','); pre=sys.argv[5:]
u=next(u for l in open('gen1.jsonl') if json.loads(l)['k']==k for u in json.loads(l)['turns'] if u['turn']==t)
s=up(u['end' if then else 'start']); me=u['seat']; w=W.in_sight(s,me); mv=1-me if then else me
for m in pre: C.do(w,parse(m))
print(show(w)); print('hand',[w.names[x].name+' '+x for x in w.seats[mv].hand if w.names[x] is not W.BLANK],'through',W.through(w,mv),'after',W.after(w,mv))
w.sent=sent; C.do(w,('fight',)); cost,bl=W._lanes(w); print(cost,bl); 
for blocks in ({},W._blocks(w,cost,bl)):
    v=C.clone(w); v.blocks=dict(blocks); C.do(v,('hold',)); S=W.Search(mv,w.turn,3000,lambda:False)
    print('--- blocks',blocks); print(show(v)); print('life',v.seats[1-mv].life,'after',W.after(v,mv),'far',S.far(v)); l=S.line(v); print('line',l,'nodes used',3000-S.nodes)
