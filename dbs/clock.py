import sys,time,random; sys.path.insert(0,'.')
from src.engine import draft_core as D
from src.ai.draft.player import Player
from src.cards.cube.decks import listed
for lv in ('hard','regular'):
    T=[]
    for seed,(a,b) in enumerate((('WU','BG'),('UR','WG'),('WB','BR'),('UB','UG'))):
        g=D.new_game((listed(a),listed(b)),seed); ps=[Player(s,lv,random.Random(seed*2+s)) for s in (0,1)]
        while g.over is None and g.turn<60:
            t=time.perf_counter(); m=ps[g.ask.seat].move(g); T.append(time.perf_counter()-t); g.log=[]; D.apply(g,m)
    T.sort(); print(lv,len(T),'moves; median',round(T[len(T)//2]*1000),'ms, 95th',round(T[int(.95*len(T))],2),'s, 99th',round(T[int(.99*len(T))],2),'s, worst',round(T[-1],2),'s; over 3 s:',sum(t>3 for t in T))
