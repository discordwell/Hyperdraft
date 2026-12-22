import base,sys,json
from base import *
from src.ai.clankers import win as W
k,t,then=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]=='then'; moves=sys.argv[4:]
u=next(u for l in open('gen1.jsonl') if json.loads(l)['k']==k for u in json.loads(l)['turns'] if u['turn']==t)
s=up(u['end' if then else 'start']); me=u['seat']; w=W.in_sight(s,me); mv=1-me if then else me
print(show(w)); print('hand',[w.names[x].name+' '+x for x in w.seats[mv].hand if w.names[x] is not W.BLANK])
for m in moves:
    print(C.label(w,parse(m))); C.do(w,parse(m)); S=W.Search(mv,w.turn,5000); print('   life',w.seats[1-mv].life,'through',W.through(w,mv),'after',W.after(w,mv),'far',S.far(w) if w.phase=='main' else '')
print(show(w))
