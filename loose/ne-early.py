import sys, json, time, random, os
sys.path.insert(0,'$LEAD/reports/even'); os.environ['SNAP']='e0'
import hearthstone as H
from src.ai.hearthstone.judge import judge
K=H.K; J=judge(); D=list(H.DECKS); rows=[]; end=time.time()+float(sys.argv[2]); s=int(sys.argv[1])
while time.time()<end:
    s+=1; rng=random.Random(s); a,b=rng.sample(D,2); g=K.new_game(tuple(K.Deck(c,tuple(k for k,n in H.DECKS[c].items() for _ in range(n))) for c in (a,b)),s,None)
    bots=[H.mind('hard:tries=30,sure=1500',i,s*7+i) for i in (0,1)]; last=None; tr=[]
    while not g.over and g.turn<120:
        i=g.seat
        if g.phase=='main' and (g.turn,g.active)!=last:
            last=(g.turn,g.active); p=[J.chance(g,k) for k in (0,1)]; tr.append([g.turn,g.active,(p[0]+1-p[1])/2,0.,g.sides[0].life+g.sides[0].armor,g.sides[1].life+g.sides[1].armor])
        t=time.process_time(); mv=bots[i].move(g); t=time.process_time()-t
        if tr: tr[-1][3]+=t
        g.blind=False; g.do(mv)
    rows.append((g.winner,tr))
json.dump(rows,open(f'/tmp/ne-early-{sys.argv[1]}.json','w'))
