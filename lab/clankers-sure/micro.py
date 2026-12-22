import base,json,time
from base import *
from src.ai.clankers import win as W, exact as X
U=[u for l in open('g0.jsonl') for u in json.loads(l)['turns'] if u['turn']>6]
S=[(W.in_sight(up(u['start']),u['seat']),u['seat']) for u in U]
def t(name,f,k=40):
    a=time.perf_counter()
    for _ in range(k):
        for s,m in S: f(s,m)
    print(name,round(1e6*(time.perf_counter()-a)/k/len(S),1),'us')
t('clone',lambda s,m:C.clone(s)); t('moves',lambda s,m:C.moves(s)); t('key',lambda s,m:W.key(s)); t('far',lambda s,m:W.Search(m,s.turn,0).far(s)); t('through',lambda s,m:W.through(s,m)); t('after',lambda s,m:W.after(s,m)); t('powers',lambda s,m:C.powers(s,m)); t('blow',lambda s,m:W.Search(m,s.turn,0).blow(s)); t('oldkey',lambda s,m:X.key(s)); t('who',lambda s,m:C.to_move(s)); t('cando',lambda s,m:W.Search(m,s.turn,0).wins(s,[r.id for r in s.seats[m].floor if C.why_no_attack(s,r) is None][:]) if any(C.why_no_attack(s,r) is None for r in s.seats[m].floor) else 0)
print(len(S), sum(len(C.moves(s)) for s,m in S)/len(S))
