"""pair.py <name> <mind json> <rules json> <games per pairing> <seed0>: every pairing of the five decks, seats swapped"""
import sys,json,time,collections,itertools; sys.path.insert(0,'/tmp')
import y3
from src.cards.yugioh.core_decks import DECKS
name,mind,rules,N,s0=sys.argv[1],json.loads(sys.argv[2]),json.loads(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
only=sys.argv[6].split(',') if len(sys.argv)>6 else None
t=time.time(); out=collections.Counter(); c=collections.Counter()
for i in range(N):
    for a,b in itertools.combinations(DECKS,2):
        if only and a not in only and b not in only: continue
        x,y=(a,b) if i%2==0 else (b,a)
        o,turns,mv,cc=y3.game((x,y,s0+i,mind,mind,rules)); c.update(cc); c['turns']+=turns; c['n']+=1
        r=.5 if o is None else float(o==0); c['first']+=r
        out[a+'|'+b]+= r if x==a else 1-r; out['n:'+a+'|'+b]+=1
        open('/tmp/ygo/exp/P_'+name,'a').write(json.dumps([out,c,round(time.time()-t)])+'\n'); out.clear(); c.clear()
