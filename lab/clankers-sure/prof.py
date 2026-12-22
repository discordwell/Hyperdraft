import base,sys,json,time,cProfile
from base import *
from src.ai.clankers import win as W
U={(u['k'],u['turn']):u for l in open('gen1.jsonl') for u in json.loads(l)['turns'] if u['k']<90}
for k,t in ((76,15),(23,18),(59,15)):
    u=U[k,t]; me=u['seat']; w=W.in_sight(up(u['start']),me); S=W.Search(me,w.turn,3000,lambda:False); print(show(w)); print('hand',[w.names[x].name for x in w.seats[me].hand],'far',S.far(w),'after',W.after(w,me),'through',W.through(w,me))
    a=time.time(); l=S.line(w); print(l,3000-S.nodes,round(time.time()-a,3))
